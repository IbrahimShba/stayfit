// JOB: explains what the app is and who made it.
function About() {
  return (
    <div className="row">
      {/* Big colored box with the main idea */}
      <div className="col-12">
        <div className="hero mb-4">
          <h1>About StayFit</h1>
          <p className="mb-0">
            StayFit is a personal wellness tracker. Many people want to eat better,
            move more and sleep well, but they forget what they did during the week.
            StayFit lets you write it down in seconds and see it in simple charts.
          </p>
        </div>
      </div>

      <div className="col-12 col-md-6 mb-3">
        <div className="card topic-card topic-move p-4 h-100">
          <h2 className="h4">How it works</h2>
          <p className="mb-0">
            You pick a day, add your water, meals, workouts and sleep, and the app adds
            everything up for you. Your data is saved in your own account, so you see only
            your days after you log in.
          </p>
        </div>
      </div>

      <div className="col-12 col-md-6 mb-3">
        <div className="card topic-card topic-water p-4 h-100">
          <h2 className="h4">Built with</h2>
          <ul className="mb-0">
            <li>React and React Router</li>
            <li>Bootstrap for the responsive layout</li>
            <li>Recharts for the charts</li>
            <li>Node.js and Express for the server</li>
            <li>PostgreSQL for the database</li>
            <li>Git, GitHub and Vercel</li>
          </ul>
        </div>
      </div>

      {/* Who made the app: its own full-width block, so the card sits in the center */}
      <div className="col-12">
        <div className="card stat-card p-4 mt-2 mx-auto text-center" style={{ maxWidth: "600px" }}>
          <h2 className="h5 mb-1">Created by Ibrahim Shbaklo</h2>
          <p className="mb-0">Built solo as a project for CSCI426 Advanced Web Programming.</p>
        </div>
      </div>
    </div>
  );
}

export default About;
