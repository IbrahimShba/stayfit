// JOB: the main file. It keeps all the data and decides which page to show.
import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Features from "./pages/Features.jsx";
import Contact from "./pages/Contact.jsx";
import DayLog from "./pages/DayLog.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Admin from "./pages/Admin.jsx";
import { askServer } from "./api.js";

// Who is logged in? Returns null if nobody is.
function loadUser() {
  const saved = localStorage.getItem("stayfit-user");
  if (saved) {
    return JSON.parse(saved);
  }
  return null;
}

function App() {
  // "logs" holds every day of this user. null means "not loaded yet".
  const [logs, setLogs] = useState(null);
  const [loadError, setLoadError] = useState("");
  // "user" is the logged in person, or null
  const [user, setUser] = useState(loadUser());

  // Get this user's days from the server
  async function loadLogs() {
    const token = localStorage.getItem("stayfit-token");
    const answer = await askServer("GET", "/api/days");
    // If the account changed while we were waiting, ignore this answer
    if (token !== localStorage.getItem("stayfit-token")) {
      return;
    }
    if (answer.expired) {
      handleLogout();
    } else if (answer.error) {
      setLoadError(answer.error);
    } else {
      setLoadError("");
      setLogs(answer);
    }
  }

  // useEffect runs this code when the page opens and every time "user" changes
  useEffect(() => {
    if (user) {
      loadLogs();
    }
  }, [user]);

  // After login or signup: keep the token and the user in the browser
  function handleLogin(answer) {
    localStorage.setItem("stayfit-token", answer.token);
    localStorage.setItem("stayfit-user", JSON.stringify(answer.user));
    setLogs(null);
    setLoadError("");
    setUser(answer.user);
  }

  // Logout: forget the token, the user and the days
  function handleLogout() {
    localStorage.removeItem("stayfit-token");
    localStorage.removeItem("stayfit-user");
    setLogs(null);
    setLoadError("");
    setUser(null);
  }

  // Protected page: needs a logged in user AND the loaded days
  function protect(page) {
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    if (loadError) {
      return (
        <div className="alert alert-danger">
          {loadError}
          <button className="btn btn-sm btn-outline-dark ms-3" onClick={loadLogs}>Try again</button>
        </div>
      );
    }
    if (logs === null) {
      // The free server may be asleep, so we tell the user to wait
      return (
        <p className="text-center py-5">
          Loading your data... if the free server was asleep, this can take up to a minute.
        </p>
      );
    }
    return page;
  }

  // Admin page: not logged in -> login. Normal user -> Home.
  // (The server also checks the role, this is only for the screen.)
  function adminOnly(page) {
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    if (user.role !== "admin") {
      return <Navigate to="/" replace />;
    }
    return page;
  }

  // Login and signup pages: if already logged in, go to Home
  function guestOnly(page) {
    if (user) {
      return <Navigate to="/" replace />;
    }
    return page;
  }

  return (
    // d-flex flex-column min-vh-100 = the page is at least as tall as the screen,
    // so the footer is pushed to the bottom even on short pages
    <div className="d-flex flex-column min-vh-100">
      <Navbar user={user} onLogout={handleLogout} />

      {/* flex-grow-1 = the main part takes all the free space */}
      <main className="container py-4 flex-grow-1">
        <Routes>
          <Route path="/" element={protect(<Home logs={logs} user={user} />)} />
          <Route path="/about" element={<About />} />
          <Route path="/features" element={<Features logs={logs || {}} />} />
          {/* Contact: a visitor sees "Log in to contact us" */}
          <Route path="/contact" element={<Contact user={user} />} />
          <Route path="/login" element={guestOnly(<Login onLogin={handleLogin} />)} />
          <Route path="/signup" element={guestOnly(<Signup onLogin={handleLogin} />)} />
          <Route path="/admin" element={adminOnly(<Admin onLogout={handleLogout} />)} />
          {/* The dynamic page: ":date" changes in the link */}
          <Route path="/log/:date" element={protect(<DayLog logs={logs} reload={loadLogs} />)} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
