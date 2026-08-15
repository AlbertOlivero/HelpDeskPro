const express = require('express');
const { db } = require('../db/database');
const { verifyToken, requireTech } = require('../middleware/auth');

const router = express.Router();

// GET /api/tickets
router.get('/', verifyToken, (req, res) => {
  const { status, priority, search } = req.query;
  let query = `
    SELECT t.*,
      u1.name as requester_name,
      u2.name as assignee_name
    FROM tickets t
    LEFT JOIN users u1 ON t.requester_id = u1.id
    LEFT JOIN users u2 ON t.assignee_id = u2.id
    WHERE 1=1
  `;
  const params = [];

  // Usuarios solo ven sus tickets
  if (req.user.role === 'user') {
    query += ' AND t.requester_id = ?';
    params.push(req.user.id);
  }

  if (status)   { query += ' AND t.status = ?';   params.push(status); }
  if (priority) { query += ' AND t.priority = ?'; params.push(priority); }
  if (search)   { query += ' AND (t.title LIKE ? OR t.id LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

  query += ' ORDER BY t.created_at DESC';

  const tickets = db.prepare(query).all(...params);
  res.json(tickets);
});

// GET /api/tickets/:id
router.get('/:id', verifyToken, (req, res) => {
  const ticket = db.prepare(`
    SELECT t.*,
      u1.name as requester_name,
      u2.name as assignee_name
    FROM tickets t
    LEFT JOIN users u1 ON t.requester_id = u1.id
    LEFT JOIN users u2 ON t.assignee_id = u2.id
    WHERE t.id = ?
  `).get(req.params.id);

  if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' });

  const comments = db.prepare(`
    SELECT c.*, u.name as author_name, u.avatar
    FROM comments c
    JOIN users u ON c.author_id = u.id
    WHERE c.ticket_id = ?
    ORDER BY c.created_at ASC
  `).all(req.params.id);

  res.json({ ...ticket, comments });
});

// POST /api/tickets
router.post('/', verifyToken, (req, res) => {
  const { title, description, category, priority } = req.body;

  if (!title || !description) {
    return res.status(400).json({ error: 'Título y descripción requeridos' });
  }

  const count = db.prepare('SELECT COUNT(*) as total FROM tickets').get();
  const newId = `TK-${String(count.total + 1).padStart(3, '0')}`;

  db.prepare(`
    INSERT INTO tickets (id, title, description, category, priority, status, requester_id)
    VALUES (?, ?, ?, ?, ?, 'open', ?)
  `).run(newId, title, description, category || 'Software', priority || 'medium', req.user.id);

  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(newId);
  res.status(201).json(ticket);
});

// PUT /api/tickets/:id
router.put('/:id', verifyToken, requireTech, (req, res) => {
  const { status, priority, assignee_id } = req.body;
  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);

  if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' });

  db.prepare(`
    UPDATE tickets
    SET status = ?, priority = ?, assignee_id = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    status      || ticket.status,
    priority    || ticket.priority,
    assignee_id !== undefined ? assignee_id : ticket.assignee_id,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// DELETE /api/tickets/:id
router.delete('/:id', verifyToken, requireTech, (req, res) => {
  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' });

  db.prepare('DELETE FROM comments WHERE ticket_id = ?').run(req.params.id);
  db.prepare('DELETE FROM tickets WHERE id = ?').run(req.params.id);
  res.json({ message: 'Ticket eliminado' });
});

// POST /api/tickets/:id/comments
router.post('/:id/comments', verifyToken, (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Comentario vacío' });

  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' });

  const result = db.prepare(`
    INSERT INTO comments (ticket_id, author_id, text)
    VALUES (?, ?, ?)
  `).run(req.params.id, req.user.id, text);

  const comment = db.prepare(`
    SELECT c.*, u.name as author_name, u.avatar
    FROM comments c
    JOIN users u ON c.author_id = u.id
    WHERE c.id = ?
  `).get(result.lastInsertRowid);

  res.status(201).json(comment);
});

// GET /api/stats
router.get('/stats/summary', verifyToken, (req, res) => {
  const total       = db.prepare('SELECT COUNT(*) as count FROM tickets').get();
  const open        = db.prepare("SELECT COUNT(*) as count FROM tickets WHERE status = 'open'").get();
  const inProgress  = db.prepare("SELECT COUNT(*) as count FROM tickets WHERE status = 'in_progress'").get();
  const resolved    = db.prepare("SELECT COUNT(*) as count FROM tickets WHERE status IN ('resolved','closed')").get();
  const critical    = db.prepare("SELECT COUNT(*) as count FROM tickets WHERE priority = 'critical'").get();

  res.json({
    total:      total.count,
    open:       open.count,
    inProgress: inProgress.count,
    resolved:   resolved.count,
    critical:   critical.count
  });
});

module.exports = router;