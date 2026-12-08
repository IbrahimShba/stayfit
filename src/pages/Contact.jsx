// JOB: the contact page. Only logged in users can send a message; a visitor is asked to log in.
// The message is saved in the database and the admin reads it in the admin inbox.
import { useState } from "react";
import { Link } from "react-router-dom";
import { sendData } from "../api.js";

function Contact({ user }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false); // true while we wait for the server

  async function handleSubmit(event) {
    event.preventDefault(); // stop the page from reloading
    setError("");
    setSent(false);
    setBusy(true);
    // We send only the message. The server knows who we are from the token.
    const answer = await sendData("/api/messages", { message: message });
    setBusy(false);
    if (answer.error) {
      setError(answer.error); // show the server's message
    } else {
      setSent(true);
      setMessage("");
    }
  }

  // A visitor (not logged in) sees a short message with two buttons
  if (!user) {
    return (
      <div className="card stat-card p-4 mx-auto text-center" style={{ maxWidth: "600px" }}>
        <div className="icon">📬</div>
        <h1 className="h3">Log in to contact us</h1>
        <p>You need an account to send a message to the StayFit team.</p>
        <div>
          <Link to="/login" className="btn btn-brand me-2">Log in</Link>
          <Link to="/signup" className="btn btn-outline-dark">Sign up</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <h1>Contact</h1>
      <p className="mb-4">Have a question, a problem or an idea? Write to us.</p>

      <div className="row g-4">
        {/* The form */}
        <div className="col-12 col-md-7">
          <div className="card p-4">
            {sent && <div className="alert alert-success">Message sent. Thank you!</div>}
            {error && <div className="alert alert-danger">{error}</div>}

            {/* The free server sleeps, so the first request can be slow. We tell the user. */}
            {busy && (
              <div className="alert alert-info">
                Sending... the free server may be asleep and can take up to a minute to wake up.
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* We already know who you are, so we do not ask for name and email */}
              <div className="alert alert-light border mb-3">
                Sending as <strong>{user.name}</strong>
                {user.email && <span> ({user.email})</span>}
              </div>

              <label className="form-label" htmlFor="c-message">Message</label>
              <textarea id="c-message" className="form-control mb-1" rows="5" required maxLength="1000"
                value={message} onChange={(e) => setMessage(e.target.value)} />
              {/* A simple counter: how many letters are used */}
              <div className="text-end mb-3"><small>{message.length} / 1000</small></div>

              <button className="btn btn-brand" type="submit" disabled={busy}>
                {busy ? "Sending..." : "Send message"}
              </button>
            </form>
          </div>
        </div>

        {/* A small info card on the side */}
        <div className="col-12 col-md-5">
          <div className="card stat-card p-4 h-100">
            <div className="icon">📬</div>
            <h2 className="h5">Where does my message go?</h2>
            <p>It is saved safely and the StayFit admin reads it in the admin inbox.</p>
            <h2 className="h5">What can I write?</h2>
            <ul className="mb-0">
              <li>A question about the app</li>
              <li>A bug you found</li>
              <li>An idea for a new feature</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}

export default Contact;
