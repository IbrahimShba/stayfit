// JOB: CRUD for days, meals and workouts. Every user can only touch his OWN data.
const express = require("express");
const pool = require("./db.js");
const requireLogin = require("./middleware.js");

const router = express.Router();

// Is the date written like 2026-12-08 and does it really exist?
function isDate(text) {
  if (!/^20\d\d-\d\d-\d\d$/.test(text)) {
    return false;
  }
  const d = new Date(text);
  return !isNaN(d.getTime()) && d.toISOString().startsWith(text);
}

// Is it a number between 0 and max?
function isGoodNumber(value, max) {
  return typeof value === "number" && value >= 0 && value <= max;
}

// Find the user's row for this date, or create it. Returns its id.
async function getDayId(userId, date) {
  const result = await pool.query(
    `INSERT INTO day_logs (user_id, log_date) VALUES ($1, $2)
     ON CONFLICT (user_id, log_date) DO UPDATE SET log_date = EXCLUDED.log_date
     RETURNING id`,
    [userId, date]
  );
  return result.rows[0].id;
}

// READ: all the days of the logged in user, in the same shape the React app already uses
router.get("/days", requireLogin, async (req, res) => {
  const days = await pool.query(
    "SELECT id, to_char(log_date, 'YYYY-MM-DD') AS date, water, sleep FROM day_logs WHERE user_id = $1",
    [req.user.id]
  );

  const logs = {};
  for (const day of days.rows) {
    const meals = await pool.query(
      "SELECT id, name, calories FROM meals WHERE day_log_id = $1 ORDER BY id", [day.id]
    );
    const workouts = await pool.query(
      "SELECT id, name, minutes FROM workouts WHERE day_log_id = $1 ORDER BY id", [day.id]
    );
    logs[day.date] = {
      water: day.water,
      sleep: Number(day.sleep),
      meals: meals.rows,
      workouts: workouts.rows,
    };
  }
  res.json(logs);
});

// UPDATE: water and sleep of one day
router.put("/days/:date", requireLogin, async (req, res) => {
  const date = req.params.date;
  const body = req.body || {};

  if (!isDate(date)) {
    return res.status(400).json({ error: "The date is not valid." });
  }
  if (!Number.isInteger(body.water) || !isGoodNumber(body.water, 100)) {
    return res.status(400).json({ error: "Water must be a whole number from 0 to 100." });
  }
  if (!isGoodNumber(body.sleep, 24)) {
    return res.status(400).json({ error: "Sleep must be from 0 to 24 hours." });
  }

  const dayId = await getDayId(req.user.id, date);
  await pool.query("UPDATE day_logs SET water = $1, sleep = $2 WHERE id = $3",
    [body.water, body.sleep, dayId]);
  res.json({ message: "Saved." });
});

// CREATE: add a meal to a day
router.post("/days/:date/meals", requireLogin, async (req, res) => {
  const date = req.params.date;
  const body = req.body || {};
  const name = String(body.name || "").trim();

  if (!isDate(date)) {
    return res.status(400).json({ error: "The date is not valid." });
  }
  if (name === "" || name.length > 100) {
    return res.status(400).json({ error: "Please write a meal name (up to 100 letters)." });
  }
  if (!Number.isInteger(body.calories) || !isGoodNumber(body.calories, 100000)) {
    return res.status(400).json({ error: "Calories must be a whole number, not negative." });
  }

  const dayId = await getDayId(req.user.id, date);
  const result = await pool.query(
    "INSERT INTO meals (day_log_id, name, calories) VALUES ($1, $2, $3) RETURNING id, name, calories",
    [dayId, name, body.calories]
  );
  res.status(201).json(result.rows[0]);
});

// CREATE: add a workout to a day
router.post("/days/:date/workouts", requireLogin, async (req, res) => {
  const date = req.params.date;
  const body = req.body || {};
  const name = String(body.name || "").trim();

  if (!isDate(date)) {
    return res.status(400).json({ error: "The date is not valid." });
  }
  if (name === "" || name.length > 100) {
    return res.status(400).json({ error: "Please write an exercise name (up to 100 letters)." });
  }
  if (!Number.isInteger(body.minutes) || !isGoodNumber(body.minutes, 1440)) {
    return res.status(400).json({ error: "Minutes must be a whole number from 0 to 1440." });
  }

  const dayId = await getDayId(req.user.id, date);
  const result = await pool.query(
    "INSERT INTO workouts (day_log_id, name, minutes) VALUES ($1, $2, $3) RETURNING id, name, minutes",
    [dayId, name, body.minutes]
  );
  res.status(201).json(result.rows[0]);
});

// DELETE: remove a meal, only if it belongs to this user
router.delete("/meals/:id", requireLogin, async (req, res) => {
  const result = await pool.query(
    `DELETE FROM meals WHERE id = $1
     AND day_log_id IN (SELECT id FROM day_logs WHERE user_id = $2)`,
    [parseInt(req.params.id) || 0, req.user.id]
  );
  if (result.rowCount === 0) {
    return res.status(404).json({ error: "Meal not found." });
  }
  res.json({ message: "Deleted." });
});

// DELETE: remove a workout, only if it belongs to this user
router.delete("/workouts/:id", requireLogin, async (req, res) => {
  const result = await pool.query(
    `DELETE FROM workouts WHERE id = $1
     AND day_log_id IN (SELECT id FROM day_logs WHERE user_id = $2)`,
    [parseInt(req.params.id) || 0, req.user.id]
  );
  if (result.rowCount === 0) {
    return res.status(404).json({ error: "Workout not found." });
  }
  res.json({ message: "Deleted." });
});

module.exports = router;
