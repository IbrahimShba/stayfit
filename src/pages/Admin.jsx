// JOB: the admin page. It shows every user and the messages from the Contact page.
// Only the admin can open it.
import { useState, useEffect } from "react";
import { askServer } from "../api.js";

function Admin({ onLogout }) {
  // "users" and "messages" are null until the server answers
  const [users, setUsers] = useState(null);
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState("");

  // Ask the server for the users and for the messages
  async function loadData() {
    setError("");
    const usersAnswer = await askServer("GET", "/api/admin/users");
    const messagesAnswer = await askServer("GET", "/api/admin/messages");
    if (usersAnswer.expired || messagesAnswer.expired) {
      onLogout(); // the token is old, log out
    } else if (usersAnswer.error) {
      setError(usersAnswer.error);
    } else if (messagesAnswer.error) {
      setError(messagesAnswer.error);
    } else {
      setUsers(usersAnswer);
      setMessages(messagesAnswer);
    }
  }

  // Run once when the page opens
  useEffect(() => {
    loadData();
  }, []);

  // Delete one message, then load everything again
  async function removeMessage(id) {
    const answer = await askServer("DELETE", "/api/admin/messages/" + id);
    if (answer.error) {
      setError(answer.error);
    } else {
      loadData();
    }
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        {error}
        <button className="btn btn-sm btn-outline-dark ms-3" onClick={loadData}>Try again</button>
      </div>
    );
  }

  if (users === null || messages === null) {
    return <p className="text-center py-5">Loading... the free server may need up to a minute to wake up.</p>;
  }

  // Count the admins and the total days by adding
  let adminCount = 0;
  let totalDays = 0;
  for (let i = 0; i < users.length; i++) {
    if (users[i].role === "admin") {
      adminCount = adminCount + 1;
    }
    totalDays = totalDays + Number(users[i].days);
  }

  return (
    <div>
      <h1 className="h2 mb-4">🛠️ Admin dashboard</h1>

      {/* Four small number cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="card stat-card p-3 text-center">
            <div className="icon">👥</div>
            <div className="number">{users.length}</div>
            Users
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card stat-card p-3 text-center">
            <div className="icon">🛡️</div>
            <div className="number">{adminCount}</div>
            Admins
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card stat-card p-3 text-center">
            <div className="icon">📅</div>
            <div className="number">{totalDays}</div>
            Days logged
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card stat-card p-3 text-center">
            <div className="icon">📬</div>
            <div className="number">{messages.length}</div>
            Messages
          </div>
        </div>
      </div>

      {/* The users table (table-responsive = scrolls sideways on a phone) */}
      <h2 className="h4 mb-3">Users</h2>
      <div className="card p-3 mb-5">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Days logged</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    {u.role === "admin" ? (
                      <span className="badge text-bg-warning">admin</span>
                    ) : (
                      <span className="badge text-bg-secondary">user</span>
                    )}
                  </td>
                  <td>{u.days}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* The inbox: messages sent from the Contact page */}
      <h2 className="h4 mb-3">Messages inbox</h2>
      {messages.length === 0 && <p>No messages yet.</p>}
      <div className="row g-3">
        {messages.map((m) => (
          <div className="col-12" key={m.id}>
            <div className="card p-3">
              <div className="d-flex justify-content-between flex-wrap gap-2">
                <div>
                  <strong>{m.name}</strong> <span className="text-secondary">({m.email})</span>
                </div>
                <small className="text-secondary">{m.sent}</small>
              </div>
              <p className="my-2" style={{ whiteSpace: "pre-wrap" }}>{m.message}</p>
              <div>
                <button className="btn btn-sm btn-outline-danger" onClick={() => removeMessage(m.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Admin;
