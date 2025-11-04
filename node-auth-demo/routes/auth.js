// routes/auth.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
require('dotenv').config();

const DB_FILE = process.env.DB_FILE || './data/db.sqlite3';

// Ensure data folder exists
if (!fs.existsSync('./data')) fs.mkdirSync('./data');

// Connect to database
const db = new sqlite3.Database(DB_FILE);

db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    email TEXT UNIQUE,
    password TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// === Register ===
router.post('/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password)
    return res.status(400).json({ error: 'All fields required' });

  const hashed = bcrypt.hashSync(password, 10);
  const query = `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`;

  db.run(query, [username, email, hashed], function (err) {
    if (err) {
      if (err.message.includes('UNIQUE'))
        return res.status(400).json({ error: 'User already exists' });
      return res.status(500).json({ error: err.message });
    }

    res.status(201).json({
      user: { id: this.lastID, username, email, created_at: new Date() },
    });
  });
});

// === Login ===
router.post('/login', (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password)
    return res.status(400).json({ error: 'Identifier and password required' });

  db.get(
    `SELECT * FROM users WHERE username = ? OR email = ?`,
    [identifier, identifier],
    (err, user) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!user) return res.status(401).json({ error: 'User not found' });

      const valid = bcrypt.compareSync(password, user.password);
      if (!valid) return res.status(401).json({ error: 'Invalid password' });

      const token = jwt.sign(
        { id: user.id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: '2h' }
      );

      res.json({ token });
    }
  );
});

// === Protected route ===
router.get('/profile', (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Missing token' });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });

    db.get(
      `SELECT id, username, email, created_at FROM users WHERE id = ?`,
      [decoded.id],
      (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(user);
      }
    );
  });
});

module.exports = router;
