const express = require("express");
const router = express.Router();
const db = require("../config/db");
const auth = require("../middleware/auth");

const OpenAI = require("openai");
const hasOpenAIKey = !!process.env.OPENAI_API_KEY;
const openai = hasOpenAIKey
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

if (!hasOpenAIKey) {
  console.log("OpenAI API key not found. AI explanation disabled.");
}

// AI explanation route
router.post('/:id/explain', auth, async (req, res) => {

  if (!openai) {
    return res.json({
      explanation: "AI explanation is disabled because API key is missing."
    });
  }

  try {

    const snippetId = req.params.id;
    const userId = req.user.id;

    const [rows] = await db.execute(
      'SELECT title, language, description, code FROM snippets WHERE id = ? AND user_id = ?',
      [snippetId, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Snippet not found." });
    }

    const snippet = rows[0];

    const response = await openai.chat.completions.create({
      model: process.env.AI_MODEL || "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Explain the code clearly and simply. Mention language, purpose and main steps."
        },
        {
          role: "user",
          content: `Explain this ${snippet.language} code:\n\n${snippet.code}`
        }
      ]
    });

    const explanation = response.choices[0].message.content;

    res.json({ explanation });

  } catch (err) {
    console.error("AI explanation error:", err);
    res.status(500).json({ error: "Failed to generate explanation." });
  }

});


// GET /snippets
router.get('/', auth, async (req, res) => {
  try {

    const { search, language, collection_id, favorite, tag } = req.query;
    const userId = req.user.id;

    let sql = `SELECT id, title, language, description,
               LEFT(code,200) AS code_preview, created_at,
               collection_id, is_favorite, tags
               FROM snippets WHERE user_id = ?`;

    const params = [userId];

    if (search) {
      const term = `%${search}%`;
      sql += " AND (title LIKE ? OR language LIKE ? OR description LIKE ?)";
      params.push(term, term, term);
    }

    if (language) {
      sql += " AND language = ?";
      params.push(language);
    }

    if (collection_id) {
      sql += " AND collection_id = ?";
      params.push(collection_id);
    }

    if (favorite === "1") {
      sql += " AND is_favorite = 1";
    }

    if (tag) {
      sql += " AND JSON_CONTAINS(tags, ?)";
      params.push(JSON.stringify(tag));
    }

    sql += " ORDER BY created_at DESC";

    const [rows] = await db.execute(sql, params);

    res.json(rows);

  } catch (err) {
    console.error("GET snippets error:", err);
    res.status(500).json({ error: "Failed to fetch snippets." });
  }
});


// GET single snippet
router.get('/:id', auth, async (req, res) => {
  try {

    const [rows] = await db.execute(
      `SELECT id,title,language,description,code,
       created_at,updated_at,collection_id,is_favorite,tags
       FROM snippets WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Snippet not found." });
    }

    res.json(rows[0]);

  } catch (err) {
    console.error("GET snippet error:", err);
    res.status(500).json({ error: "Failed to fetch snippet." });
  }
});


// Public share route
router.get('/share/:id', async (req, res) => {
  try {

    const [rows] = await db.execute(
      "SELECT id,title,language,description,code,created_at,tags FROM snippets WHERE id = ?",
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Snippet not found." });
    }

    res.json(rows[0]);

  } catch (err) {
    console.error("Share snippet error:", err);
    res.status(500).json({ error: "Failed to fetch snippet." });
  }
});


// Create snippet
router.post('/', auth, async (req, res) => {
  try {

    const { title, language, description, code } = req.body;

    if (!title || !language || !code) {
      return res.status(400).json({
        error: "Title, language and code are required."
      });
    }

    const [result] = await db.execute(
      "INSERT INTO snippets (title,language,description,code,user_id) VALUES (?,?,?,?,?)",
      [title, language, description, code, req.user.id]
    );

    res.json({
      id: result.insertId,
      title,
      language,
      description,
      code
    });

  } catch (err) {
    console.error("Create snippet error:", err);
    res.status(500).json({ error: "Failed to create snippet." });
  }
});


// Update snippet
router.put('/:id', auth, async (req, res) => {
  try {

    const { title, language, description, code } = req.body;

    await db.execute(
      `UPDATE snippets
       SET title=?,language=?,description=?,code=?
       WHERE id=? AND user_id=?`,
      [title, language, description, code, req.params.id, req.user.id]
    );

    res.json({ message: "Snippet updated successfully." });

  } catch (err) {
    console.error("Update snippet error:", err);
    res.status(500).json({ error: "Failed to update snippet." });
  }
});


// Delete snippet
router.delete('/:id', auth, async (req, res) => {
  try {

    await db.execute(
      "DELETE FROM snippets WHERE id=? AND user_id=?",
      [req.params.id, req.user.id]
    );

    res.json({ message: "Snippet deleted successfully." });

  } catch (err) {
    console.error("Delete snippet error:", err);
    res.status(500).json({ error: "Failed to delete snippet." });
  }
});


module.exports = router;
