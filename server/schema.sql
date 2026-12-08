-- JOB: creates the StayFit tables. Run it ONLY in the stayfit-db database.
-- It does not delete anything. "IF NOT EXISTS" skips a table that is already there.

-- 1) The people who sign up
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,                -- number given automatically
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(200) NOT NULL UNIQUE,      -- two accounts cannot share an email
  password_hash VARCHAR(200) NOT NULL,             -- the hashed password, never the real one
  role          VARCHAR(10)  NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- 2) One row for each day of each user
CREATE TABLE IF NOT EXISTS day_logs (
  id       SERIAL PRIMARY KEY,
  user_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,  -- who owns this day
  log_date DATE    NOT NULL,
  water    INTEGER NOT NULL DEFAULT 0 CHECK (water >= 0),
  sleep    NUMERIC(4,1) NOT NULL DEFAULT 0 CHECK (sleep >= 0 AND sleep <= 24),
  UNIQUE (user_id, log_date)                       -- a user has each date only once
);

-- 3) Meals of a day
CREATE TABLE IF NOT EXISTS meals (
  id         SERIAL PRIMARY KEY,
  day_log_id INTEGER NOT NULL REFERENCES day_logs(id) ON DELETE CASCADE,
  name       VARCHAR(100) NOT NULL,
  calories   INTEGER NOT NULL CHECK (calories >= 0)
);

-- 4) Workouts of a day
CREATE TABLE IF NOT EXISTS workouts (
  id         SERIAL PRIMARY KEY,
  day_log_id INTEGER NOT NULL REFERENCES day_logs(id) ON DELETE CASCADE,
  name       VARCHAR(100) NOT NULL,
  minutes    INTEGER NOT NULL CHECK (minutes >= 0)
);

-- 5) Messages from the Contact page (only logged-in users can send, only the admin can read)
--    No foreign key: the name and email are copied from the sender's account.
CREATE TABLE IF NOT EXISTS messages (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100)  NOT NULL,
  email      VARCHAR(200)  NOT NULL,
  message    VARCHAR(1000) NOT NULL,
  created_at TIMESTAMP     NOT NULL DEFAULT NOW()
);
