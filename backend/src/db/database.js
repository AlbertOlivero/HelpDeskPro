const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const db = new Database(path.join(__dirname, '../../helpdesk.db'));

function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      dept TEXT,
      status TEXT DEFAULT 'active',
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tickets (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT DEFAULT 'Software',
      priority TEXT DEFAULT 'medium',
      status TEXT DEFAULT 'open',
      requester_id INTEGER,
      assignee_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (requester_id) REFERENCES users(id),
      FOREIGN KEY (assignee_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id TEXT NOT NULL,
      author_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ticket_id) REFERENCES tickets(id),
      FOREIGN KEY (author_id) REFERENCES users(id)
    );
  `);

  // Crear usuarios demo si no existen
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get('carlos@empresa.com');
  if (!existing) {
    const hash = bcrypt.hashSync('1234', 10);
    const insert = db.prepare(`
      INSERT INTO users (name, email, password, role, dept, avatar)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insert.run('Carlos Méndez',  'carlos@empresa.com', hash, 'admin',      'IT',      'CM');
    insert.run('Ana Rodríguez',  'ana@empresa.com',    hash, 'technician', 'Soporte', 'AR');
    insert.run('Luis Torres',    'luis@empresa.com',   hash, 'user',       'Ventas',  'LT');
    insert.run('María López',    'maria@empresa.com',  hash, 'technician', 'Redes',   'ML');
    insert.run('Pedro Sánchez',  'pedro@empresa.com',  hash, 'user',       'RRHH',    'PS');

    // Tickets demo
    const ticket = db.prepare(`
      INSERT INTO tickets (id, title, description, category, priority, status, requester_id, assignee_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    ticket.run('TK-001', 'Error en impresora del área de ventas', 'La impresora HP LaserJet no responde desde ayer.', 'Hardware', 'high',     'open',        3, 2);
    ticket.run('TK-002', 'No puedo acceder a mi correo corporativo', 'Dice credenciales incorrectas.', 'Software', 'critical',  'in_progress', 5, 2);
    ticket.run('TK-003', 'Solicitud de nueva laptop para contabilidad', 'El equipo actual tiene 6 años.', 'Hardware', 'low',      'resolved',    4, 1);
    ticket.run('TK-004', 'VPN no conecta desde trabajo remoto', 'Error timeout en los servidores.', 'Red',      'high',      'open',        3, null);
    ticket.run('TK-005', 'Actualización de Office 365', 'Necesito la versión 2025.', 'Software', 'medium',    'in_progress', 5, 2);

    console.log('✅ Base de datos inicializada con datos demo');
  }
}

module.exports = { db, initDB };