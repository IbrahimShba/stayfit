// JOB: the top menu bar with links to every page.
import { NavLink } from "react-router-dom";

function Navbar({ user, onLogout }) {
  // NavLink adds the class "active" to the page we are on
  return (
    <nav className="navbar navbar-expand-md navbar-dark brand-nav">
      <div className="container">
        <NavLink className="navbar-brand fw-bold" to="/">💪 StayFit</NavLink>
        <button className="navbar-toggler" type="button"
          data-bs-toggle="collapse" data-bs-target="#menu">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="menu">
          <ul className="navbar-nav ms-auto align-items-md-center">
            <li className="nav-item"><NavLink className="nav-link" to="/" end>Home</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/features">Features</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/about">About</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/contact">Contact</NavLink></li>

            {/* The Admin link is shown only when the user's role is admin */}
            {user && user.role === "admin" && (
              <li className="nav-item"><NavLink className="nav-link" to="/admin">Admin</NavLink></li>
            )}

            {/* Logged in: show Logout. Not logged in: show Log in */}
            {user ? (
              <li className="nav-item ms-md-3">
                <button className="btn btn-brand btn-sm" onClick={onLogout}>
                  Log out ({user.name})
                </button>
              </li>
            ) : (
              <li className="nav-item"><NavLink className="nav-link" to="/login">Log in</NavLink></li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
