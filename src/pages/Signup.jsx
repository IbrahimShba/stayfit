// JOB: the signup page (create a new account).
import { useState } from "react";
import { Link } from "react-router-dom";
import { sendData } from "../api.js";

function Signup({ onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false); // true while we wait for the server

  async function handleSubmit(event) {
    event.preventDefault(); // do not reload the page
    setError("");
    setBusy(true);
    const answer = await sendData("/api/signup", { name: name, email: email, password: password });
    setBusy(false);
    if (answer.error) {
      setError(answer.error); // show the server's message
    } else {
      onLogin(answer); // a new account is logged in right away
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-6 col-lg-5">
        <div className="card auth-card">
          <div className="auth-icon">🌱</div>
          <h2 className="text-center">Create your account</h2>
          <p className="text-center mb-4">It takes less than a minute.</p>

          {error && <div className="alert alert-danger">{error}</div>}

          {/* The free server sleeps, so the first request can be slow. We tell the user. */}
          {busy && (
            <div className="alert alert-info">
              Please wait... the free server may be asleep and can take up to a minute to wake up.
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label className="form-label" htmlFor="name">Name</label>
            <input id="name" type="text" className="form-control mb-3" required maxLength="100"
              value={name} onChange={(e) => setName(e.target.value)} />

            <label className="form-label" htmlFor="email">Email</label>
            <input id="email" type="email" className="form-control mb-3" required
              value={email} onChange={(e) => setEmail(e.target.value)} />

            <label className="form-label" htmlFor="password">Password (6 characters or more)</label>
            <input id="password" type="password" className="form-control mb-3" required
              minLength="6" maxLength="50"
              value={password} onChange={(e) => setPassword(e.target.value)} />

            <button type="submit" className="btn btn-brand w-100" disabled={busy}>
              {busy ? "Please wait..." : "Create account"}
            </button>
          </form>

          <p className="text-center mt-3 mb-0">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
