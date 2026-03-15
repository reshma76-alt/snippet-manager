/**
 * Express server for Online Code Snippet Manager API
 * Mounts auth and snippet routes; enables CORS for frontend
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const snippetRoutes = require('./routes/snippets');
const collectionRoutes = require('./routes/collections');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: true })); // Allow frontend (Vercel) and same-origin
app.use(express.json({ limit: '1mb' }));

// Routes (auth router has POST /register and POST /login)
app.use('/', authRoutes);
app.use('/snippets', snippetRoutes);
app.use('/collections', collectionRoutes);

// Health check for Render
app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
