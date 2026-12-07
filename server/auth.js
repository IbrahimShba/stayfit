// JOB: signup and login.
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("./db.js");

const router = express.Router();

// A token is like an ID card: it says who the user is and what role he has
function makeToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// SIGNUP: create a new account
router.post("/signup", async (req, res) => {
  const body = req.body || {};
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  // Validation: check the data before saving it
  if (name === "" || email === "" || password === "") {
    return res.status(400).json({ error: "Please fill in all fields." });
  }
  if (name.length > 100 || email.length > 200) {
    return res.status(400).json({ error: "Name or email is too long." });
  }
  if (!email.includes("@") || !email.includes(".")) {
    return res.status(400).json({ error: "Please enter a valid email." });
  }
  if (password.length < 6 || password.length > 50) {
    return res.status(400).json({ error: "Password must be 6 to 50 characters." });
  }

  // Is this email already used?
  const found = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (found.rows.length > 0) {
    return res.status(400).json({ error: "This email already has an account." });
  }

  // Never save the real password, only its hash
  const hash = await bcrypt.hash(password, 10);
  const result = await pool.query(
    "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, role",
    [name, email, hash]
  );

  const user = result.rows[0];
  res.status(201).json({ token: makeToken(user), user: user });
});

// LOGIN: check the email and password
router.post("/login", async (req, res) => {
  const body = req.body || {};
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (email === "" || password === "") {
    return res.status(400).json({ error: "Please fill in all fields." });
  }

  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  const found = result.rows[0];

  // Same message for both cases, so nobody can guess which emails exist
  if (!found) {
    return res.status(401).json({ error: "Wrong email or password." });
  }
  const correct = await bcrypt.compare(password, found.password_hash);
  if (!correct) {
    return res.status(401).json({ error: "Wrong email or password." });
  }

  const user = { id: found.id, name: found.name, email: found.email, role: found.role };
  res.json({ token: makeToken(user), user: user });
});

module.exports = router;