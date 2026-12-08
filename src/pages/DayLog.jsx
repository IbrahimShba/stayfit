import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getDay, getToday, totalCalories, totalMinutes, moveDate } from "../utils.js";
import { askServer } from "../api.js";

// JOB: the dynamic page. It shows and edits ONE day (water, sleep, meals, workouts).
// The date comes from the link, for example /log/2026-11-16

// Daily goals (same numbers as on the Home page), used for the progress bars
const waterGoal = 8;
const sleepGoal = 8;

// Turn a value into a bar width from 0 to 100 (never more than 100)
function percent(value, goal) {
  let result = (value / goal) * 100;
  if (result > 100) {
    result = 100;
  }
  return result;
}

function DayLog({ logs, reload }) {
  const { date } = useParams();
  const day = getDay(logs, date);

  const [mealName, setMealName] = useState("");
  const [mealCalories, setMealCalories] = useState("");
  const [workoutName, setWorkoutName] = useState("");
  const [workoutMinutes, setWorkoutMinutes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false); // true while we wait for the server

  // Send one change to the server, then load the days again
  async function save(method, path, data) {
    setBusy(true);
    setError("");
    const answer = await askServer(method, path, data);
    if (answer.error) {
      setError(answer.error);
    }
    await reload(); // this also logs out if the token expired
    setBusy(false);
    return !answer.error; // true if it worked
  }

  function addWater(amount) {
    let newWater = day.water + amount;
    if (newWater < 0) {
      newWater = 0; // never go below 0
    }
    save("PUT", "/api/days/" + date, { water: newWater, sleep: day.sleep });
  }

  function saveSleep(event) {
    event.preventDefault(); // stop the page from reloading
    const hours = Number(event.target.sleep.value);
    save("PUT", "/api/days/" + date, { water: day.water, sleep: hours });
  }

  async function addMeal(event) {
    event.preventDefault();
    const newMeal = { name: mealName, calories: Number(mealCalories) };
    const worked = await save("POST", "/api/days/" + date + "/meals", newMeal);
    if (worked) {
      setMealName("");
      setMealCalories("");
    }
  }

  async function addWorkout(event) {
    event.preventDefault();
    const newWorkout = { name: workoutName, minutes: Number(workoutMinutes) };
    const worked = await save("POST", "/api/days/" + date + "/workouts", newWorkout);
    if (worked) {
      setWorkoutName("");
      setWorkoutMinutes("");
    }
  }

  // Delete by the id that the database gave the item
  function removeMeal(id) {
    save("DELETE", "/api/meals/" + id);
  }

  function removeWorkout(id) {
    save("DELETE", "/api/workouts/" + id);
  }

  return (
    <>
      {/* Top bar: previous day, the date, next day */}
      <div className="day-header d-flex justify-content-between align-items-center mb-3">
        <Link className="btn btn-outline-light btn-sm" to={"/log/" + moveDate(date, -1)}>← Previous</Link>
        <div className="text-center">
          <h1 className="h4 m-0">{date}</h1>
          {date === getToday() && <span className="badge text-bg-warning">Today</span>}
        </div>
        <Link className="btn btn-outline-light btn-sm" to={"/log/" + moveDate(date, 1)}>Next →</Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-3">
        {/* WATER */}
        <div className="col-12 col-md-6">
          <div className="card topic-card topic-water p-3 h-100">
            <h2 className="h5">💧 Water</h2>
            <div className="number" style={{ color: "var(--water)" }}>
              {day.water} <span className="goal-of">of {waterGoal} glasses</span>
            </div>
            <div className="progress goal-bar my-2">
              <div className="progress-bar" style={{ width: percent(day.water, waterGoal) + "%", background: "var(--water)" }}></div>
            </div>
            <div className="mt-2">
              <button className="btn btn-brand me-2" disabled={busy} onClick={() => addWater(1)}>Add a glass</button>
              <button className="btn btn-outline-dark" disabled={busy} onClick={() => addWater(-1)}>Remove one</button>
            </div>
          </div>
        </div>

        {/* SLEEP */}
        <div className="col-12 col-md-6">
          <div className="card topic-card topic-sleep p-3 h-100">
            <h2 className="h5">😴 Sleep</h2>
            <div className="number" style={{ color: "var(--sleep)" }}>
              {day.sleep} <span className="goal-of">of {sleepGoal} hours</span>
            </div>
            <div className="progress goal-bar my-2">
              <div className="progress-bar" style={{ width: percent(day.sleep, sleepGoal) + "%", background: "var(--sleep)" }}></div>
            </div>
            {/* the "key" makes the box show the right number when the day changes */}
            <form onSubmit={saveSleep} className="d-flex gap-2" key={date + "-" + day.sleep}>
              <input className="form-control" name="sleep" type="number" min="0" max="24" step="0.5"
                defaultValue={day.sleep} aria-label="Hours slept" />
              <button className="btn btn-brand" disabled={busy}>Save</button>
            </form>
          </div>
        </div>

        {/* MEALS */}
        <div className="col-12 col-md-6">
          <div className="card topic-card topic-food p-3 h-100">
            <h2 className="h5">🍎 Meals</h2>
            <div className="number" style={{ color: "var(--food)" }}>
              {totalCalories(day)} <span className="goal-of">calories</span>
            </div>
            <form onSubmit={addMeal} className="row g-2 my-2">
              <div className="col-7">
                <input className="form-control" placeholder="Meal" required
                  value={mealName} onChange={(e) => setMealName(e.target.value)} />
              </div>
              <div className="col-5">
                <input className="form-control" type="number" min="0" placeholder="Calories" required
                  value={mealCalories} onChange={(e) => setMealCalories(e.target.value)} />
              </div>
              <div className="col-12"><button className="btn btn-brand" disabled={busy}>Add meal</button></div>
            </form>
            {day.meals.length === 0 && <p className="mb-0">No meals yet. Add your first one above.</p>}
            <ul className="list-group">
              {day.meals.map((meal) => (
                <li className="list-group-item d-flex justify-content-between align-items-center" key={meal.id}>
                  <span>{meal.name} – <strong>{meal.calories}</strong> cal</span>
                  <button className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => removeMeal(meal.id)}>Delete</button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* WORKOUTS */}
        <div className="col-12 col-md-6">
          <div className="card topic-card topic-move p-3 h-100">
            <h2 className="h5">🏃 Workouts</h2>
            <div className="number" style={{ color: "var(--move)" }}>
              {totalMinutes(day)} <span className="goal-of">minutes</span>
            </div>
            <form onSubmit={addWorkout} className="row g-2 my-2">
              <div className="col-7">
                <input className="form-control" placeholder="Exercise" required
                  value={workoutName} onChange={(e) => setWorkoutName(e.target.value)} />
              </div>
              <div className="col-5">
                <input className="form-control" type="number" min="0" placeholder="Minutes" required
                  value={workoutMinutes} onChange={(e) => setWorkoutMinutes(e.target.value)} />
              </div>
              <div className="col-12"><button className="btn btn-brand" disabled={busy}>Add workout</button></div>
            </form>
            {day.workouts.length === 0 && <p className="mb-0">No workouts yet. Add your first one above.</p>}
            <ul className="list-group">
              {day.workouts.map((workout) => (
                <li className="list-group-item d-flex justify-content-between align-items-center" key={workout.id}>
                  <span>{workout.name} – <strong>{workout.minutes}</strong> min</span>
                  <button className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => removeWorkout(workout.id)}>Delete</button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}

export default DayLog;
