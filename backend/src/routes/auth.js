const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../db/database');

const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña requeridos' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (!user) {
    return res.status(401).json({ error: 'Credenciales incorrectas' });
  }

  const validPassword = bcrypt.compareSync(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ error: 'Credenciales incorrectas' });
  }

  if (user.status !== 'active') {
    return res.status(403).json({ error: 'Usuario inactivo' });
  }

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, dept: user.dept },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      dept: user.dept
    }
  });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  // Con JWT el logout se maneja en el frontend eliminando el token
  res.json({ message: 'Sesión cerrada' });
});

module.exports = router;