# HireTrack: Job Portal & Recruitment Management System

Job seekers search for jobs, apply once and follow each application. Recruiters post jobs, review applicants and move them through a fixed hiring process.

**Built with:** React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Mongoose, JWT, Jest

![Landing page](docs/screenshots/landing.png)

<details><summary>More screenshots</summary>

![Job search](docs/screenshots/jobs.png)
![Applicants](docs/screenshots/applicants.png)
<img src="docs/screenshots/applications-mobile.png" alt="Application tracking on a phone" width="320">

</details>

## Features

- Register, log in and log out as a job seeker or recruiter
- Search by keyword; filter by location, job type and experience; pages of results
- Apply once per job, enforced by a unique database index
- Hiring steps: Applied → Under review → Shortlisted → Interview scheduled → Selected or Rejected
- Recruiters create, edit, close, reopen and delete only their own jobs
- Works on phones and desktops

## Architecture

```mermaid
flowchart LR
  B["Browser: React"] -->|"/api requests with cookie"| P["Vite proxy, or Vercel rewrite"]
  P --> E["Express API"]
  E --> D[("MongoDB")]
```

The browser sees only one address, so the login cookie works without cross-site problems.

## Run it on your computer

You need [Node.js 24](https://nodejs.org), Git, and a MongoDB database: a free [Atlas](https://www.mongodb.com/atlas) cluster or a local installation.

**1. Install and configure the backend**

```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env` and set:

| Variable | Value |
|---|---|
| `MONGODB_URI` | Your database address, with `/job-portal-dev` as the database name |
| `JWT_SECRET` | A long random text. The file shows a command that creates one |

**2. Add demo data and start the backend**

```bash
npm run seed
npm run dev
```

**3. In a second terminal, start the website**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Demo accounts: `recruiter@example.com` and `jobseeker@example.com`, password `Password123`. They are for development only.

| Problem | Likely cause |
|---|---|
| `Environment variable ... is missing` | `backend/.env` does not exist or is not filled in |
| `Could not connect to any servers` | Your IP address is not allowed in Atlas under Network Access |
| `bad auth` | Wrong database user or password. Special characters in the password must be URL-encoded |
| Website says "Cannot reach the server" | The backend is not running |

## Test

```bash
cd backend
npm run lint
npm test
```

The tests start a temporary MongoDB and never touch your data. The first run downloads it, so it needs internet.

For manual API testing, import `docs/HireTrack.postman_collection.json` into Postman and run it from top to bottom.

## Documentation

- [API](docs/API_DOCUMENTATION.md)
- [Deployment](docs/DEPLOYMENT_GUIDE.md)
- [How the code works](PROJECT_NOTES.md)
- [Progress](PROJECT_PROGRESS.md)

## Known limitations

- No email verification, password reset, file upload or admin area yet
- Logging out clears the cookie, but a stolen token would stay valid for up to one day
- The login limit is counted in memory, so on Vercel each running instance counts separately
- Keyword search reads through all open jobs, which is fine for a small site; a larger one needs a search index
