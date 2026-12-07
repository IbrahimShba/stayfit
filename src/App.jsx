// JOB: the main file. It keeps all the data and decides which page to show.
import { useState } from "react";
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

// Read the saved data from the browser (localStorage). If nothing is saved, start empty.
function loadLogs() {
  const saved = localStorage.getItem("stayfit-logs");
  if (saved) {
    return JSON.parse(saved);
  }
  return {};
}

// Who is logged in? Returns null if nobody is.
function loadUser() {
  const saved = localStorage.getItem("stayfit-user");
  if (saved) {
    return JSON.parse(saved);
  }
  return null;
}

function App() {
  // "logs" holds every day the user logged, like { "2026-11-16": { water: 3, ... } }
  const [logs, setLogs] = useState(loadLogs());
  // "user" is the logged in person, or null
  const [user, setUser] = useState(loadUser());

  // Save one day: update the data on screen AND in the browser
  function updateDay(date, newDay) {
    const newLogs = Object.assign({}, logs); // make a copy of all logs
    newLogs[date] = newDay;                  // put the new day inside
    setLogs(newLogs);                        // show it on screen
    localStorage.setItem("stayfit-logs", JSON.stringify(newLogs)); // keep it saved
  }

  // After login or signup: keep the token and the user in the browser
  function handleLogin(answer) {
    localStorage.setItem("stayfit-token", answer.token);
    localStorage.setItem("stayfit-user", JSON.stringify(answer.user));
    setUser(answer.user);
  }

  // Logout: forget the token and the user
  function handleLogout() {
    localStorage.removeItem("stayfit-token");
    localStorage.removeItem("stayfit-user");
    setUser(null);
  }

  // Protected page: show it only if logged in, else go to the login page
  function protect(page) {
    if (user) {
      return page;
    }
    return <Navigate to="/login" replace />;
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
          <Route path="/" element={protect(<Home logs={logs} />)} />
          <Route path="/about" element={<About />} />
          <Route path="/features" element={<Features logs={logs} />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={guestOnly(<Login onLogin={handleLogin} />)} />
          <Route path="/signup" element={guestOnly(<Signup onLogin={handleLogin} />)} />
          {/* The dynamic page: ":date" changes in the link */}
          <Route path="/log/:date" element={protect(<DayLog logs={logs} updateDay={updateDay} />)} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
