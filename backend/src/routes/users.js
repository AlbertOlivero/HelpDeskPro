const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../db/database');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/users
router.get('/', verifyToken, requireAdmin, (req, res) => {
  const users = db.prepare('SELECT id, name, email, role, dept, status, avatar, created_at FROM users').all();
  res.json(users);
});

// GET /api/users/:id
router.get('/:id', verifyToken, requireAdmin, (req, res) => {
  const user = db.prepare('SELECT id, name, email, role, dept, status, avatar FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json(user);
});

// POST /api/users
router.post('/', verifyToken, requireAdmin, (req, res) => {
  const { name, email, password, role, dept } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Nombre, email y contraseña requeridos' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(400).json({ error: 'El email ya está registrado' });

  const hash = bcrypt.hashSync(password, 10);
  const avatar = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const result = db.prepare(`
    INSERT INTO users (name, email, password, role, dept, avatar)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(name, email, hash, role || 'user', dept || '', avatar);

  const user = db.prepare('SELECT id, name, email, role, dept, status, avatar FROM users WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(user);
});

// PUT /api/users/:id
router.put('/:id', verifyToken, requireAdmin, (req, res) => {
  const { name, email, role, dept, status } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

  db.prepare(`
    UPDATE users SET name = ?, email = ?, role = ?, dept = ?, status = ? WHERE id = ?
  `).run(
    name   || user.name,
    email  || user.email,
    role   || user.role,
    dept   || user.dept,
    status || user.status,
    req.params.id
  );

  const updated = db.prepare('SELECT id, name, email, role, dept, status, avatar FROM users WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// DELETE /api/users/:id
router.delete('/:id', verifyToken, requireAdmin, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ message: 'Usuario eliminado' });
});

// GET /api/technicians
router.get('/list/technicians', verifyToken, (req, res) => {
  const techs = db.prepare("SELECT id, name, avatar FROM users WHERE role IN ('admin','technician') AND status = 'active'").all();
  res.json(techs);
});

module.exports = router;