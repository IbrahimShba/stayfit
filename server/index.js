// JOB: starts the server and connects the routes.
const express = require("express");
const cors = require("cors");
const pool = require("./db.js");
const authRoutes = require("./auth.js");
const dayRoutes = require("./days.js");
const adminRoutes = require("./admin.js");
const messageRoutes = require("./messages.js");

const app = express();

app.use(cors());         // allow the React site to call this server
app.use(express.json()); // read JSON sent by the site

// A test link: is the server running and can it reach the database?
app.get("/api/health", async (req, res) => {
  const result = await pool.query("SELECT COUNT(*) FROM users");
  res.json({ ok: true, users: Number(result.rows[0].count) });
});

app.use("/api", authRoutes);    // /api/signup and /api/login
app.use("/api", dayRoutes);     // days, meals and workouts
app.use("/api", adminRoutes);   // admin only
app.use("/api", messageRoutes); // contact messages

// Unknown link
app.use((req, res) => {
  res.status(404).json({ error: "Not found." });
});

// Error handling: any error in a route ends up here
app.use((error, req, res, next) => {
  console.log(error.message);
  if (error.status === 400) {
    return res.status(400).json({ error: "The data sent is not valid." });
  }
  res.status(500).json({ error: "Something went wrong on the server." });
});

const port = process.env.PORT || 5000;
app.listen(port, (error) => {
  if (error) {
    // for example: another server is already using this port
    console.log("The server could not start: " + error.message);
    return;
  }
  console.log("StayFit server is running on http://localhost:" + port);
});
