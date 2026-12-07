// JOB: routes that only an admin can use.
const express = require("express");
const pool = require("./db.js");
const requireLogin = require("./middleware.js");
const { requireAdmin } = require("./middleware.js");

const router = express.Router();

// READ: every user and how many days he logged (never send password hashes)
router.get("/admin/users", requireLogin, requireAdmin, async (req, res) => {
  const result = await pool.query(
    `SELECT users.id, users.name, users.email, users.role, COUNT(day_logs.id) AS days
     FROM users
     LEFT JOIN day_logs ON day_logs.user_id = users.id
     GROUP BY users.id
     ORDER BY users.id`
  );
  res.json(result.rows);
});

module.exports = router;
