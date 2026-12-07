// JOB: checks the login token before a protected route runs.
const jwt = require("jsonwebtoken");

function requireLogin(req, res, next) {
  const header = req.headers.authorization || ""; // looks like: "Bearer TOKEN"
  const token = header.replace("Bearer ", "");

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // gives { id, role }
  } catch (error) {
    return res.status(401).json({ error: "Please log in." });
  }
  next(); // the token is good, continue to the route
}

module.exports = requireLogin;
