# StayFit 💪

**StayFit** is a wellness tracker website. Every day you can write down how much water you drank, what you ate, how long you exercised and how many hours you slept. The app adds everything up for you and shows it in easy charts. In Phase 2 it has real accounts: you sign up, log in, and your data is saved in a database on a server.

- **Live website (frontend, Vercel):** https://stayfit-ib.vercel.app/
- **Backend API (Render):** https://stayfit-api-594k.onrender.com (health check: `/api/health`)
- **GitHub repository:** https://github.com/IbrahimShba/stayfit

**Built for:** CSCI426 Advanced Web Programming, Section C, Fall 2026 (Project Phase 2, theme: HealthTrack, a fitness and wellness tracking website)

**Group statement:** I worked alone on this project (no group).

> **Note:** the backend runs on a free Render server that goes to sleep after about 15 minutes without visitors. The first request after a sleep can take about 50 seconds. After that it is fast.

---

## Project Description

Many people want to eat better, move more and sleep well, but they forget what they did during the week. StayFit solves this: you create an account, pick a day, add your water, meals, workouts and sleep, and the app shows your totals, a "This week" summary and two 7-day charts.

**Phase 1** was a React website that saved data in the browser (localStorage). **Phase 2** adds a Node.js backend, a PostgreSQL database, login/signup and roles. The Phase 1 version is kept in Git with the tag `phase1`.

## Features

- Sign up and log in (passwords are hashed, login uses a token)
- Each user sees and edits only their own data
- Log water (glasses), meals (with calories), workouts (with minutes) and sleep (hours) for any day
- Home page with today's numbers, a "This week" summary and two 7-day bar charts (calories and workout minutes)
- Features page with a list of all the days you logged
- **Admin dashboard** (admin only): number of users, admins and logged days, plus a table of all users
- **Role-based access control (RBAC):** two roles, `user` and `admin`. The server checks the role, so a normal user gets a 403 error on admin links
- Data validation and error messages (for example: wrong password, email already used, negative numbers)
- Responsive design: works on desktop and on mobile (with a mobile menu button)

## Pages

| Page | Link | Who can open it |
|------|------|-----------------|
| Home | `/` | Logged-in users |
| Day Log (dynamic page) | `/log/:date` | Logged-in users |
| Features | `/features` | Everyone |
| About | `/about` | Everyone |
| Contact | `/contact` | Everyone (shows a thank-you message, no server) |
| Log in | `/login` | Visitors not logged in |
| Sign up | `/signup` | Visitors not logged in |
| Admin | `/admin` | Admin only (a normal user is sent to Home) |

The **Day Log** page is the dynamic page: it reads the date from the link with `useParams` and shows that day's data.

## Technologies and Libraries Used

**Frontend**
- [React](https://react.dev/) (built with [Vite](https://vite.dev/)): the user interface
- [React Router](https://reactrouter.com/): pages, protected pages, and the date in the link
- [Bootstrap](https://getbootstrap.com/): responsive grid, navbar, cards and buttons
- [Recharts](https://recharts.org/): the bar charts

**Backend**
- [Node.js](https://nodejs.org/) with [Express](https://expressjs.com/): the server and the API
- [pg](https://node-postgres.com/): talks to PostgreSQL
- [bcrypt](https://www.npmjs.com/package/bcrypt): hashes passwords
- [jsonwebtoken](https://www.npmjs.com/package/jsonwebtoken): login token (valid 7 days)
- [cors](https://www.npmjs.com/package/cors) and [dotenv](https://www.npmjs.com/package/dotenv): allow the website to call the server, and read secret settings

**Database and hosting**
- PostgreSQL on [Neon](https://neon.com/) (free plan)
- Backend on [Render](https://render.com/) (free plan)
- Frontend on [Vercel](https://vercel.com/) (hobby plan)
- Git and GitHub: version control

The design styles (colors, hero section, cards) are in `src/index.css`. No pre-built website template was used. The libraries above are cited as required.

## Database

Four tables. A user has many days, and a day has many meals and many workouts. The full code is in `server/schema.sql`.

| Table | Main columns | Relation |
|-------|--------------|----------|
| `users` | id, name, email (unique), password_hash, role, created_at | |
| `day_logs` | id, user_id, log_date, water, sleep | `user_id` points to `users` (one user, many days; each date only once per user) |
| `meals` | id, day_log_id, name, calories | `day_log_id` points to `day_logs` |
| `workouts` | id, day_log_id, name, minutes | `day_log_id` points to `day_logs` |

Deleting a user deletes their days, meals and workouts too (`ON DELETE CASCADE`). The tables also have checks, for example calories and minutes cannot be negative, and sleep is between 0 and 24.

## API

All links start with `/api`. Links marked "token" need the header `Authorization: Bearer TOKEN` (the token comes from login).

| Method | Link | Needs | What it does |
|--------|------|-------|--------------|
| GET | `/api/health` | nothing | Checks that the server and the database work |
| POST | `/api/signup` | nothing | Creates an account (`name`, `email`, `password`) |
| POST | `/api/login` | nothing | Returns a token and the user (`email`, `password`) |
| GET | `/api/days` | token | All days of the logged-in user |
| PUT | `/api/days/:date` | token | Saves water and sleep of a day |
| POST | `/api/days/:date/meals` | token | Adds a meal (`name`, `calories`) |
| POST | `/api/days/:date/workouts` | token | Adds a workout (`name`, `minutes`) |
| DELETE | `/api/meals/:id` | token | Deletes one of your meals |
| DELETE | `/api/workouts/:id` | token | Deletes one of your workouts |
| GET | `/api/admin/users` | token + admin role | Lists all users with the number of days each logged |

## Security

- Passwords are never saved as text, only as a bcrypt hash.
- Wrong email and wrong password give the same message, so nobody can find out which emails exist.
- Every data route uses the user id from the token, so a user can only reach their own data.
- The admin route is checked on the server (`requireAdmin`), not only hidden on the screen.
- Secrets (`DATABASE_URL`, `JWT_SECRET`) are in `.env` and in the Render settings. They are not in Git.

## Setup Instructions

You need [Node.js](https://nodejs.org/) and a PostgreSQL database (for example a free project on Neon).

### 1. Get the project

```
git clone https://github.com/IbrahimShba/stayfit.git
cd stayfit
```

### 2. Start the backend

```
cd server
npm install
```

Create a file `server/.env` with your own values:

```
DATABASE_URL=your PostgreSQL connection string
JWT_SECRET=any long random text
PORT=5000
```

Create the tables by running `server/schema.sql` in your database (for example in the Neon SQL editor). Then start the server:

```
node index.js
```

Open http://localhost:5000/api/health. You should see `{"ok":true,"users":0}`.

### 3. Start the frontend

Open a second terminal in the project folder:

```
npm install
npm run dev
```

Open http://localhost:5173. The website calls http://localhost:5000 by default. To use another server, set `VITE_API_URL` (for example `VITE_API_URL=https://your-server.onrender.com`) before running or building.

### 4. Make an admin

Everyone who signs up gets the role `user`. To make an admin, sign up first, then run this in your database:

```
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

To make a production build of the frontend, run `npm run build`.

## Deployment

- **Frontend:** Vercel, deployed from the `main` branch. The variable `VITE_API_URL` points to the Render server.
- **Backend:** Render (free instance), root directory `server`, build command `npm install`, start command `node index.js`. Variables: `DATABASE_URL` and `JWT_SECRET`.
- **Database:** Neon PostgreSQL (free plan).

## Project Structure

```
stayfit/
├── index.html            the single HTML page
├── vercel.json           makes page links work after refresh on Vercel
├── screenshots/          the images used in this README
├── server/               the backend (Node.js + Express)
│   ├── index.js          starts the server, connects the routes, handles errors
│   ├── db.js             connection to PostgreSQL
│   ├── schema.sql        creates the 4 tables
│   ├── auth.js           signup and login
│   ├── middleware.js     requireLogin and requireAdmin
│   ├── days.js           days, meals and workouts (CRUD + validation)
│   └── admin.js          admin only: list of users
└── src/                  the frontend (React)
    ├── main.jsx          starting file: loads React, Bootstrap and the router
    ├── App.jsx           keeps the user and the logs, protects pages, shows the right page
    ├── api.js            sends requests to the server with the token
    ├── utils.js          small helper functions (dates and totals)
    ├── index.css         colors and custom styles
    ├── components/
    │   ├── Navbar.jsx    top menu bar (Log in / Log out, Admin link for admins)
    │   └── Footer.jsx    bottom bar
    └── pages/
        ├── Home.jsx      today's numbers, "This week" summary and charts
        ├── Features.jsx
        ├── About.jsx
        ├── Contact.jsx
        ├── Login.jsx
        ├── Signup.jsx
        ├── Admin.jsx     admin dashboard
        └── DayLog.jsx    the dynamic page
```

## Screenshots

### Home (desktop)
![Home page](screenshots/home.png)

### Log in
![Login page](screenshots/login.png)

### Day Log (dynamic page)
![Day Log page](screenshots/daylog.png)

### Admin dashboard
![Admin page](screenshots/admin.png)

### Features
![Features page](screenshots/features.png)

### About
![About page](screenshots/about.png)

### Contact
![Contact page](screenshots/contact.png)

### Mobile view
<img src="screenshots/mobile.png" alt="Mobile view" width="250">

## Version Control

The project was built step by step with Git. Phase 1 is marked with the tag `phase1`. All Phase 2 work was done on the branch `phase2` with clear commits (login and signup pages, logs through the API, admin dashboard, weekly summary), and then merged into `main`.

## Future Scope

- Daily goals with progress bars
- Email notifications
- Delete users from the admin page
- Limit the server (CORS) to the StayFit website only

## Credits

- React, React Router, Bootstrap, Recharts, Express, pg, bcrypt, jsonwebtoken, cors and dotenv are open-source libraries (links above).
- Font: Nunito from Google Fonts.

---

## Author

**Ibrahim Shbaklo** — CSCI426 Advanced Web Programming
