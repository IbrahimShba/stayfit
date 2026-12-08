// JOB: the admin page. It shows every user. Only the admin can open it.
import { useState, useEffect } from "react";
import { askServer } from "../api.js";

function Admin({ onLogout }) {
  // "users" is null until the server answers
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");

  // Ask the server for the list of users
  async function loadUsers() {
    setError("");
    const answer = await askServer("GET", "/api/admin/users");
    if (answer.expired) {
      onLogout(); // the token is old, log out
    } else if (answer.error) {
      setError(answer.error);
    } else {
      setUsers(answer);
    }
  }

  // Run once when the page opens
  useEffect(() => {
    loadUsers();
  }, []);

  if (error) {
    return (
      <div className="alert alert-danger">
        {error}
        <button className="btn btn-sm btn-outline-dark ms-3" onClick={loadUsers}>Try again</button>
      </div>
    );
  }

  if (users === null) {
    return <p className="text-center">Loading...</p>;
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
      <h2 className="mb-4">🛠️ Admin dashboard</h2>

      {/* Three small number cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card stat-card p-3 text-center">
            <h3>{users.length}</h3>
            <p className="mb-0">Users</p>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card stat-card p-3 text-center">
            <h3>{adminCount}</h3>
            <p className="mb-0">Admins</p>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card stat-card p-3 text-center">
            <h3>{totalDays}</h3>
            <p className="mb-0">Days logged</p>
          </div>
        </div>
      </div>

      {/* The users table (table-responsive = scrolls sideways on a phone) */}
      <div className="card p-3">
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
    </div>
  );
}

export default Admin;
