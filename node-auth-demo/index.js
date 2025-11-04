// index.js
require('dotenv').config();
const express = require('express');
const bodyParser = require('express').json; // express.json()
const authRoutes = require('./routes/auth');

const app = express();
app.use(bodyParser());

app.use('/api/auth', authRoutes);

app.get('/', (req, res) => res.send('Node Auth Demo is running'));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
