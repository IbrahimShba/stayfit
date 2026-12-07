// JOB: checks the login token (and the role) before a protected route runs.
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

// RBAC: only an admin may continue. Always use it AFTER requireLogin.
function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Only an admin can do this." });
  }
  next();
}

module.exports = requireLogin;
module.exports.requireAdmin = requireAdmin;
