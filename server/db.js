// JOB: the connection to the database. Other files use "pool" to run queries.
const { Pool } = require("pg");
require("dotenv").config({ quiet: true }); // read the secrets from .env

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// If the database closes a sleeping connection, write it down instead of crashing
pool.on("error", (error) => {
  console.log("Database connection error:", error.message);
});

module.exports = pool;