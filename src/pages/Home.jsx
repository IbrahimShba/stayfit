// JOB: the main page. Shows today's goals, the week summary and the 7-day charts.
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { getToday, getDay, totalCalories, totalMinutes, lastDays, weekTotals } from "../utils.js";

// The daily goals. Change a number here and the whole page follows.
const goals = { water: 8, calories: 2000, minutes: 30, sleep: 8 };

// How much of the goal is done, from 0 to 100 (used for the width of the bar)
function percent(value, goal) {
  let done = Math.round((Number(value) / goal) * 100);
  if (done > 100) {
    done = 100; // the bar never goes past full
  }
  return done;
}

// One goal card: icon, "3 / 8", label and a progress bar
function GoalCard({ icon, value, goal, label, color }) {
  return (
    <div className="col-6 col-md-3">
      <div className="card goal-card p-3 h-100">
        <div className="icon">{icon}</div>
        <div className="number" style={{ color: color }}>
          {value} <span className="goal-of">/ {goal}</span>
        </div>
        <div className="mb-2">{label}</div>
        <div className="progress goal-bar">
          <div className="progress-bar" style={{ width: percent(value, goal) + "%", background: color }}></div>
        </div>
      </div>
    </div>
  );
}

function Home({ logs, user }) {
  const today = getToday();
  const day = getDay(logs, today);

  // The totals of the last 7 days
  const week = weekTotals(logs);

  // Only the first word of the name, for the greeting
  const firstName = user.name.split(" ")[0];

  // Build the data for the chart: one item for each of the last 7 days
  const chartData = lastDays(7).map((date) => {
    const d = getDay(logs, date);
    return { day: date.slice(5), calories: totalCalories(d), minutes: totalMinutes(d) };
  });

  return (
    <>
      <section className="hero text-center mb-4">
        <h1>Hello, {firstName}! 👋</h1>
        <p className="lead mb-4">Today is {today}. Ready to log your day?</p>
        <Link to={"/log/" + today} className="btn btn-brand btn-lg px-5">Log today</Link>
      </section>

      <h2 className="h4 mb-3">Today's goals</h2>
      <div className="row g-3 mb-5">
        <GoalCard icon="💧" value={day.water} goal={goals.water} label="glasses of water" color="var(--water)" />
        <GoalCard icon="🍎" value={totalCalories(day)} goal={goals.calories} label="calories eaten" color="var(--food)" />
        <GoalCard icon="🏃" value={totalMinutes(day)} goal={goals.minutes} label="workout minutes" color="var(--move)" />
        <GoalCard icon="😴" value={day.sleep} goal={goals.sleep} label="hours of sleep" color="var(--sleep)" />
      </div>

      {/* The week summary: the totals of the last 7 days */}
      <h2 className="h4 mb-3">This week</h2>
      <div className="row g-3 mb-5">
        <div className="col-6 col-md-3">
          <div className="card stat-card p-3 text-center">
            <div className="icon">📅</div>
            <div className="number">{week.daysLogged} / 7</div>
            days logged
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card stat-card p-3 text-center">
            <div className="icon">💧</div>
            <div className="number">{week.water}</div>
            glasses of water
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card stat-card p-3 text-center">
            <div className="icon">🍎</div>
            <div className="number">{week.calories}</div>
            calories eaten
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card stat-card p-3 text-center">
            <div className="icon">🏃</div>
            <div className="number">{week.minutes}</div>
            workout minutes
          </div>
        </div>
      </div>

      <h2 className="h4 mb-3">Last 7 days</h2>
      <div className="row g-3">
        <div className="col-12 col-md-6">
          <div className="card p-3">
            <h3 className="h6">Calories</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="calories" fill="#ef7b45" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="col-12 col-md-6">
          <div className="card p-3">
            <h3 className="h6">Workout minutes</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="minutes" fill="#2eaa6b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}

export default Home;
