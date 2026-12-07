// JOB: the login page.
import { useState } from "react";
import { Link } from "react-router-dom";
import { sendData } from "../api.js";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault(); // do not reload the page
    setError("");
    const answer = await sendData("/api/login", { email: email, password: password });
    if (answer.error) {
      setError(answer.error); // show the server's message
    } else {
      onLogin(answer); // answer has the token and the user
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-6 col-lg-5">
        <div className="card p-4">
          <h2 className="mb-3">Log in</h2>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <label className="form-label" htmlFor="email">Email</label>
            <input id="email" type="email" className="form-control mb-3" required
              value={email} onChange={(e) => setEmail(e.target.value)} />

            <label className="form-label" htmlFor="password">Password</label>
            <input id="password" type="password" className="form-control mb-3" required
              value={password} onChange={(e) => setPassword(e.target.value)} />

            <button type="submit" className="btn btn-brand w-100">Log in</button>
          </form>
          <p className="text-center mt-3 mb-0">
            No account yet? <Link to="/signup">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
