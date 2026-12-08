// JOB: the Contact page messages.
// A logged in user can SEND a message. Only an admin can READ or DELETE messages.
const express = require("express");
const pool = require("./db.js");
const requireLogin = require("./middleware.js");
const { requireAdmin } = require("./middleware.js");

const router = express.Router();

// CREATE: save a message from the Contact page (login needed)
router.post("/messages", requireLogin, async (req, res) => {
  const body = req.body || {};
  const message = String(body.message || "").trim();

  // Validation: check the message before saving
  if (message === "" || message.length > 1000) {
    return res.status(400).json({ error: "Please write a message (up to 1000 letters)." });
  }

  // The name and email come from the ACCOUNT in the database, not from the browser.
  // So nobody can send a message pretending to be someone else.
  const account = await pool.query("SELECT name, email FROM users WHERE id = $1", [req.user.id]);
  if (account.rows.length === 0) {
    return res.status(401).json({ error: "Please log in." });
  }

  // Protect the free database: the inbox keeps at most 500 messages
  const count = await pool.query("SELECT COUNT(*) FROM messages");
  if (Number(count.rows[0].count) >= 500) {
    return res.status(429).json({ error: "The inbox is full. Please try again later." });
  }

  await pool.query(
    "INSERT INTO messages (name, email, message) VALUES ($1, $2, $3)",
    [account.rows[0].name, account.rows[0].email, message]
  );
  res.status(201).json({ message: "Message sent." });
});

// READ: all messages, newest first (admin only)
router.get("/admin/messages", requireLogin, requireAdmin, async (req, res) => {
  const result = await pool.query(
    `SELECT id, name, email, message, to_char(created_at, 'YYYY-MM-DD HH24:MI') AS sent
     FROM messages
     ORDER BY id DESC`
  );
  res.json(result.rows);
});

// DELETE: remove one message (admin only)
router.delete("/admin/messages/:id", requireLogin, requireAdmin, async (req, res) => {
  const result = await pool.query("DELETE FROM messages WHERE id = $1", [parseInt(req.params.id) || 0]);
  if (result.rowCount === 0) {
    return res.status(404).json({ error: "Message not found." });
  }
  res.json({ message: "Deleted." });
});

module.exports = router;
