/**
 * Collections (lists) CRUD - Snipit-style grouping of snippets
 */
const express = require('express');
const db = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

// GET /collections - List all collections for the user
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, name, created_at FROM collections WHERE user_id = ? ORDER BY name',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /collections error:', err);
    res.status(500).json({ error: 'Failed to fetch collections.' });
  }
});

// POST /collections - Create collection
router.post('/', async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Collection name is required.' });

    const [result] = await db.execute(
      'INSERT INTO collections (user_id, name) VALUES (?, ?)',
      [req.user.id, name]
    );
    const [rows] = await db.execute('SELECT id, name, created_at FROM collections WHERE id = ?', [
      result.insertId,
    ]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /collections error:', err);
    res.status(500).json({ error: 'Failed to create collection.' });
  }
});

// PUT /collections/:id - Update collection name
router.put('/:id', async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Collection name is required.' });

    const [result] = await db.execute(
      'UPDATE collections SET name = ? WHERE id = ? AND user_id = ?',
      [name, req.params.id, req.user.id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ error: 'Collection not found.' });

    const [rows] = await db.execute('SELECT id, name, created_at FROM collections WHERE id = ?', [
      req.params.id,
    ]);
    res.json(rows[0]);
  } catch (err) {
    console.error('PUT /collections error:', err);
    res.status(500).json({ error: 'Failed to update collection.' });
  }
});

// DELETE /collections/:id - Delete collection (snippets stay, collection_id set to null)
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.execute(
      'DELETE FROM collections WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ error: 'Collection not found.' });
    res.json({ message: 'Collection deleted.' });
  } catch (err) {
    console.error('DELETE /collections error:', err);
    res.status(500).json({ error: 'Failed to delete collection.' });
  }
});

module.exports = router;
