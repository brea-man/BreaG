// index.js
require('dotenv').config();
const express = require('express');
const authRoutes = require('./routes/auth'); // make sure routes/auth.js exists

const app = express();

// ✅ use express.json() directly for parsing JSON requests
app.use(express.json());

// ✅ routes
app.use('/api/auth', authRoutes);

// ✅ default route
app.get('/', (req, res) => res.send('Node Auth Demo is running successfully 🚀'));

// ✅ start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ Server listening on port ${PORT}`));
