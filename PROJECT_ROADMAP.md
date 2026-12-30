# Project Roadmap: Job Portal & Recruitment Management System

**Status:** the core version is built. Read `PROJECT_PROGRESS.md` for what is finished, and for the places where the code differs from this plan.
**Written:** 29 December 2026

**How to read this file.** On the first read, only read sections 1, 2 and 16. The rest is reference: we return to each part when its phase begins. You are not expected to understand every word today.

**Labels used here**

- **[Checked]**: I confirmed it on the date above, by running it or from the official source.
- **[To test]**: a sensible design that we must prove during the named phase.
- **[Estimate]**: my judgement, not a measurement.

## Contents

1. Introduction, problem and objectives
2. What the first version includes
3. Requirements
4. Technology stack
5. System architecture
6. Frontend architecture
7. Backend architecture
8. Database design
9. Authentication and authorization
10. Main workflows
11. REST API specification
12. Folder structure
13. Security, testing and way of working
14. Phase-by-phase roadmap
15. Deployment architecture
16. Schedules: one week
17. Essential and optional features
18. Interview preparation
19. Risks and limitations
20. Completion checklist 
21. Sources

---

## 1. Introduction, problem and objectives

### What it is

A website where **job seekers** find and apply for jobs, **recruiters** post jobs and manage applicants, and an **administrator** supervises the platform.

### The real-world problem

Imagine a small company that receives applications by email. CVs get lost, two people contact the same applicant, and applicants never learn what happened. The system fixes this by keeping every job, application and status in one place.

| Person | Problem today | What the system gives them |
|---|---|---|
| Job seeker | "Did anyone read my application?" | A status they can check at any time |
| Recruiter | Applications spread across emails | One list per job, with clear stages |
| Administrator | No overall view | Users, jobs and statistics in one place |

### Objectives

1. Build and deploy a working full-stack application.
2. Make every claim on your resume true and demonstrable.
3. Make you able to explain, change and debug any file without help.

Objective 3 matters most. An interviewer can tell quickly when a candidate did not write or understand the code.

---

## 2. What the first version includes

All **Must** requirements in section 3 are built, except deployment, which needs your accounts. The **Should** and optional features are future work. The project was built first with AI assistance; understanding it, and adding a feature yourself, comes next. Say this honestly if an interviewer asks.

---

## 3. Requirements

A **functional requirement** is what the system does. A **non-functional requirement** is how well it does it.

### Functional requirements

Priority: **Must** = on your resume or needed for it. **Should** = you asked for it, built after the Musts. **Could** = only if time remains.

| ID | Requirement | Role | Priority |
|---|---|---|---|
| F1 | Register as job seeker or recruiter | Visitor | Must |
| F2 | Log in and log out | All | Must |
| F3 | Browse open jobs and view details | Everyone | Must |
| F4 | Search by keyword; filter by location, type, experience | Everyone | Must |
| F5 | Apply for a job, once only | Job seeker | Must |
| F6 | View own applications and their status | Job seeker | Must |
| F7 | Create, edit, close and delete own jobs | Recruiter | Must |
| F8 | View applicants for own jobs | Recruiter | Must |
| F9 | Move an application through allowed stages | Recruiter | Must |
| F10 | View and edit own profile | Job seeker, recruiter | Should |
| F11 | Withdraw an eligible application | Job seeker | Should |
| F12 | Dashboards with real counts | Job seeker, recruiter | Should |
| F13 | View and block users, moderate jobs, platform statistics | Admin | Should (additional phase) |

### Non-functional requirements

| Quality | Target | How we check it |
|---|---|---|
| Security | No plain-text passwords, no secrets in Git, permissions checked on the server | Automated tests and manual review |
| Reliability | Every error returns a clear JSON message | Tests for each error type |
| Performance | Lists are paginated; common queries use indexes | MongoDB `explain()` |
| Usability | Works on a 360 px phone and a desktop | Manual test |
| Accessibility | Labels on inputs, usable by keyboard | Manual test and Lighthouse |
| Maintainability | One responsibility per file, lint passes | ESLint in CI |

We will not claim numbers such as "handles 10,000 users" unless we measure them.

---

## 4. Technology stack

### Restaurant analogy

- **React** is the dining area and menu: what the customer sees.
- **The REST API** is the waiter's order slip: a fixed way to ask for things.
- **Express** is the kitchen: it checks and prepares each order.
- **MongoDB** is the store room: it keeps things permanently.
- **JWT** is a wristband: it shows you already proved who you are.

### Why each technology

| Technology | What it does | Why we chose it | Alternative |
|---|---|---|---|
| JavaScript | Language for both sides | One language to learn | TypeScript: safer, more to learn |
| React | Builds the interface from components | On your resume; widely used | Angular, Vue |
| Vite | Runs and builds the frontend | Fast and simple | Next.js: more features than we need |
| Tailwind CSS | Styling with small classes | Consistent design quickly | Plain CSS, Bootstrap |
| React Router | Shows a page for each URL | Standard for React single-page apps | Next.js routing |
| Axios | Sends HTTP requests | One shared setup; treats 4xx/5xx as errors | `fetch`, built into browsers |
| Context API | Shares the logged-in user | Built into React | Redux: too much for one shared value |
| Node.js | Runs JavaScript on the server | On your resume | Java, Python |
| Express | Routes and middleware | Small and easy to explain | NestJS |
| MongoDB Atlas | Hosted database | On your resume; has a free tier | PostgreSQL |
| Mongoose | Schemas and queries for MongoDB | Adds validation and structure | Native driver |
| Zod | Checks request data | Readable rules, clear messages | express-validator, Joi |
| bcrypt | Hashes passwords | Deliberately slow, so guessing is costly | argon2 |
| Jest + Supertest | Automated API tests | You asked for them; widely known | Vitest, node:test |
| Swagger / OpenAPI | API description | Interactive documentation | Markdown only |

**A fair answer to "Why MongoDB?"** Do not say "because it is faster than SQL". This data is quite relational, so PostgreSQL would also be a good choice. Say: "Job posts fit documents well, and it let me use JavaScript objects from browser to database. I used references and a unique index for the relationships."

### Versions

I installed these together on Node.js 24.24.0. A small Express test with login cookie and JWT passed in Jest, and a small React + Tailwind + Router page built successfully **[Checked]**.

| Part | Versions |
|---|---|
| Runtime | Node.js 24 LTS, npm 11 |
| Backend | express 5.3, mongoose 9.13, zod 4.6, jsonwebtoken 9.0, bcrypt 6.0, helmet 9.0, cors 2.8, cookie-parser 1.4, express-rate-limit 8.7, dotenv 18.0 |
| Frontend | react 19.3, react-router 8.5, vite 8.4, tailwindcss 4.3, axios 1.23 |
| Tests and tools | jest 30.5, supertest 7.3, mongodb-memory-server 12.1, eslint 10.17 |

Three things that check taught us:

- We use modern `import`/`export` syntax (ES modules). Jest failed on it with default settings and passed with `NODE_OPTIONS=--experimental-vm-modules`. We will put this in the test script.
- npm 11 printed a warning that some packages, including `bcrypt`, have install scripts that need approval. bcrypt still worked in the test. I will explain this in Phase 2.
- `npm audit` reported 18 moderate warnings after the development tools were added, and none before. We will review them in Phase 9 and will not run `npm audit fix --force` blindly, because it can install breaking versions.

---

## 5. System architecture

**In simple words:** the browser never talks to the database. It asks the backend, the backend checks the rules, and only the backend talks to the database.

```mermaid
flowchart LR
  subgraph Browser["User's browser"]
    UI["React application"]
  end
  subgraph Server["Backend"]
    MW["Middleware: security, login, role, validation"]
    BL["Controllers and services"]
    MO["Mongoose models"]
  end
  DB[("MongoDB Atlas")]
  UI -->|"HTTPS request with JSON and cookie"| MW
  MW --> BL
  BL --> MO
  MO -->|"Query"| DB
  DB -->|"Documents"| MO
  BL -->|"JSON response"| UI
```

This is a **three-tier architecture**: presentation (React), logic (Express), data (MongoDB).

**Why not connect React to MongoDB directly?** Anyone can read code sent to a browser. The database password would be public, and every user could skip your rules.

### Frontend-to-backend communication

```mermaid
sequenceDiagram
  actor U as Recruiter
  participant P as React page
  participant S as API service (Axios)
  participant M as Express middleware
  participant C as Controller and service
  participant D as MongoDB
  U->>P: Fills the form and clicks Create job
  P->>S: createJob(formData)
  S->>M: POST /api/v1/jobs with JSON and cookie
  M->>M: Check cookie, role and input
  alt A check fails
    M-->>S: 400, 401 or 403 with an error message
    S-->>P: Error object
    P-->>U: Shows the message
  else All checks pass
    M->>C: Request continues
    C->>D: Insert the job
    D-->>C: Saved document
    C-->>S: 201 Created with the job
    S-->>P: Job data
    P-->>U: Shows success
  end
```

---

## 6. Frontend architecture

| Layer | Folder | Responsibility | Must not |
|---|---|---|---|
| Pages | `pages/` | One screen per URL | Contain raw Axios calls |
| Components | `components/` | Reusable pieces: button, job card, status badge | Know about the whole app |
| Layouts | `layouts/` | Shared frame: navbar, sidebar, footer | Fetch page data |
| Context | `context/` | The logged-in user | Hold every piece of data |
| Hooks | `hooks/` | Reusable logic, such as `useAuth` | Return JSX |
| Services | `services/` | All API calls | Touch the screen |
| Routes | `routes/` | URL list and protected routes | Be trusted as security |

**Rule to remember:** hiding a button in React is for convenience. The security check is always on the backend, because anyone can call the API without your website.

### Pages

| URL | Page | Access |
|---|---|---|
| `/` | Landing | Everyone |
| `/register`, `/login` | Register, login | Visitors |
| `/jobs`, `/jobs/:id` | Listings, details | Everyone |
| `/profile` | Profile | Logged in |
| `/dashboard` | Job seeker dashboard | Job seeker |
| `/applications` | Application tracking | Job seeker |
| `/recruiter` | Recruiter dashboard | Recruiter |
| `/recruiter/jobs` | Manage jobs | Recruiter |
| `/recruiter/jobs/new`, `/recruiter/jobs/:id/edit` | Create, edit job | Recruiter |
| `/recruiter/jobs/:id/applicants` | Applicants | Recruiter |
| `/admin` | Admin dashboard | Admin |
| `*` | 404 | Everyone |

Each page that loads data has four states: **loading, error, empty, success**. Handling all four is a large part of what separates professional work from a college assignment.

---

## 7. Backend architecture

### Life of one request

```text
Request
  -> Security middleware   headers, CORS, body size, rate limit
  -> Database check        connect, or reuse the open connection
  -> Route                 which URL and method?
  -> authenticate          who are you?                401 if unknown
  -> authorize             is your role allowed?       403 if not
  -> validate              is the input correct?       400 if not
  -> Controller            reads the request, sends the response
  -> Service               business rules, ownership   403, 404, 409
  -> Model                 talks to MongoDB
Response, or -> Error handler -> one consistent error format
```

| Layer | Question it answers | Example |
|---|---|---|
| Route | Which function handles this URL? | `POST /jobs` goes to `createJob` |
| Middleware | May this request continue? | Is the token valid? |
| Controller | What came in, what goes out? | Read `req.body`, send 201 |
| Service | What are the business rules? | Is this status change allowed? |
| Model | What does the data look like? | A job must have a title |

**Why separate controllers and services?** Controllers know about HTTP and services do not. Rules in a service can be reused and tested without a web request. This is **separation of concerns**.

### One response format

```json
{ "success": true, "data": { "id": "..." }, "meta": { "page": 1, "limit": 10, "total": 42 } }
```

```json
{ "success": false, "error": { "code": "DUPLICATE_APPLICATION", "message": "You have already applied for this job." } }
```

`meta` appears only on paginated lists. Validation errors also include `details`, one message per wrong field.

---

## 8. Database design

### Words to know

| MongoDB | Similar SQL idea | Meaning |
|---|---|---|
| Database | Database | Everything for this project |
| Collection | Table | A group of similar documents |
| Document | Row | One record, similar to a JSON object |
| Field | Column | One value inside a document |
| ObjectId | Primary key | The unique `_id` MongoDB creates |
| Reference | Foreign key | Storing another document's `_id`. MongoDB does **not** enforce it, so our code must |

### Relationships

```mermaid
erDiagram
  USERS ||--o| COMPANIES : "recruiter owns"
  USERS ||--o{ JOBS : "recruiter posts"
  COMPANIES ||--o{ JOBS : "has"
  USERS ||--o{ APPLICATIONS : "job seeker submits"
  JOBS ||--o{ APPLICATIONS : "receives"
  USERS {
    ObjectId _id PK
    string name
    string email UK
    string passwordHash
    string role
    boolean isActive
    object profile
  }
  COMPANIES {
    ObjectId _id PK
    ObjectId owner FK
    string name
    string website
    string location
    string description
  }
  JOBS {
    ObjectId _id PK
    ObjectId recruiter FK
    ObjectId company FK
    string title
    string description
    string location
    string employmentType
    number minExperience
    array skills
    string status
  }
  APPLICATIONS {
    ObjectId _id PK
    ObjectId job FK
    ObjectId applicant FK
    string coverLetter
    string status
    array statusHistory
  }
```

An application joins one job seeker to one job. One person applies to many jobs and one job has many applicants. This is a **many-to-many** relationship, and `applications` is the joining collection.

### Main rules

| Collection | Important rules |
|---|---|
| users | `role` is `jobseeker`, `recruiter` or `admin`. Email is lowercase and unique. `passwordHash` is never returned |
| companies | One per recruiter in this version (`owner` is unique) |
| jobs | `employmentType`: full-time, part-time, internship, contract. `status`: open or closed. `minExperience` in years, 0 for freshers |
| applications | `status` as in section 10. `statusHistory` keeps each status, who changed it and when |

All collections have `createdAt` and `updatedAt`.

**Embed or reference?** We embed the job seeker's `profile` because it belongs to one user and is read with them. We reference jobs from applications because a job has its own life and is shared by many applications.

**Resumes:** the profile stores a **link** to a resume (for example, Google Drive), not an uploaded file. File upload needs separate storage and is an optional feature.

### Indexes

An index is like the index of a book: it finds the page without reading every page. It makes reads faster but writes slightly slower.

| Collection | Index | Purpose |
|---|---|---|
| users | `email`, unique | Fast login, no duplicate accounts |
| companies | `owner`, unique | One company per recruiter |
| jobs | `status + createdAt` | Newest open jobs |
| jobs | `recruiter + createdAt` | "My jobs" |
| applications | `job + applicant`, **unique** | Prevents duplicate applications |
| applications | `applicant + createdAt` | "My applications" |

**Preventing duplicates.** Checking "does one exist?" and then inserting is not enough: two clicks at the same moment can both pass the check. This is a **race condition**. The unique index makes the database reject the second insert, and we return 409. This is an excellent interview answer.

**Search.** We start with an escaped, case-insensitive partial match, so "reac" finds "React". It is simple, but it generally cannot use an index well. For many thousands of jobs we would move to a text index or Atlas Search. Say this trade-off openly.

**Seeding.** `npm run seed` adds sample data. It will refuse to run in production and will never delete existing data by default.

---

## 9. Authentication and authorization

- **Authentication:** who are you? Failure gives **401**.
- **Authorization:** are you allowed to do this? Failure gives **403**.

Airport analogy: your passport proves who you are; your boarding pass decides which plane you may enter.

### Passwords

We store a bcrypt **hash**, never the password. Hashing is one-way. bcrypt also adds a random **salt**, so equal passwords get different hashes. If the database leaks, attackers must guess each password slowly. bcrypt uses only the first 72 bytes, so we limit password length.

### JWT

A JSON Web Token has three parts: `header.payload.signature`.

- The payload holds the user's id and an expiry time.
- It is **signed, not encrypted**. Anyone holding it can read it, so it never contains secrets.
- If anyone changes the payload, the signature no longer matches and we reject it.

### Login flow

```mermaid
sequenceDiagram
  actor U as User
  participant R as React
  participant A as Express API
  participant D as MongoDB
  U->>R: Email and password
  R->>A: POST /api/v1/auth/login
  A->>D: Find user by email
  D-->>A: User with password hash, or nothing
  A->>A: Compare password with bcrypt
  alt Wrong details
    A-->>R: 401 Invalid email or password
  else Correct
    A->>A: Sign a JWT that expires
    A-->>R: 200 with user data and HttpOnly cookie
    R-->>U: Opens the dashboard
  end
  Note over R,A: Later requests
  R->>A: Request, the browser adds the cookie
  A->>A: Verify signature and expiry
  A->>D: Is this user still active?
  A-->>R: Data, or 401 or 403
```

### Where we keep the token

| Option | Strength | Weakness |
|---|---|---|
| `localStorage` | Very simple | Any malicious script on the page (XSS) can read and steal it |
| Memory only | Harder to steal | Lost on refresh |
| **HttpOnly cookie (our choice)** | JavaScript cannot read it | The browser sends it automatically, so we must handle CSRF |

Settings: `HttpOnly`, `Secure` in production, `SameSite=Lax`, expires after 1 day.

**The deployment problem, and our solution.** Two Vercel projects get two different `vercel.app` addresses. `vercel.app` is on the Public Suffix List **[Checked]**, so browsers treat them as different *sites*, and a `SameSite=Lax` cookie would not be sent between them. Our solution: the frontend forwards `/api/*` to the backend, so the browser sees only one address. In development, Vite's proxy does the same job.

- Vercel documents forwarding to an external address **[Checked]**.
- Forwarding between our two projects with login cookies is **[To test]** in Phase 4, with a tiny deployed test. If it fails, the fallback is a token in the `Authorization` header, and I will explain the trade-off then.

**CSRF** means another website tricks a logged-in browser into sending a request. Our defences: `SameSite=Lax`, never changing data in a GET request, and checking the `Origin` header on requests that change data.

**Logout limitation.** Logout deletes the cookie, but a stolen copy of the token would work until it expires. We reduce this with a short lifetime and by checking on each request that the user is still active.

### Three checks for a recruiter's action

1. **Authenticated?** Valid token.
2. **Right role?** `recruiter`.
3. **Owner?** `job.recruiter` equals the logged-in user's id.

Many beginners forget the third. Without it, any recruiter could edit another recruiter's jobs by changing the id in the URL. This flaw is called **IDOR** (insecure direct object reference).

Nobody can register as admin. The admin account is created by a separate script.

---

## 10. Main workflows

### Applying for a job

```mermaid
flowchart TD
  A["Job seeker clicks Apply"] --> B{"Logged in?"}
  B -->|No| B1["401: go to login"]
  B -->|Yes| C{"Role is job seeker?"}
  C -->|No| C1["403: not allowed"]
  C -->|Yes| D{"Job exists and is open?"}
  D -->|No| D1["404 or 409 with a message"]
  D -->|Yes| E["Try to insert the application"]
  E --> F{"Unique index accepts it?"}
  F -->|No| F1["409: already applied"]
  F -->|Yes| G["201: status is Applied"]
  G --> H["Shown in My applications"]
```

### Recruitment management

```mermaid
flowchart LR
  A["Recruiter logs in"] --> B["Completes company profile"]
  B --> C["Creates job"]
  C --> D["Receives applications"]
  D --> E["Reviews applicant"]
  E --> F["Updates status"]
  F --> G["Job seeker sees new status"]
  C --> H["Closes job when filled"]
```

### Application status rules

```mermaid
stateDiagram-v2
  [*] --> Applied
  Applied --> UnderReview
  Applied --> Withdrawn
  UnderReview --> Shortlisted
  UnderReview --> Rejected
  UnderReview --> Withdrawn
  Shortlisted --> InterviewScheduled
  Shortlisted --> Rejected
  Shortlisted --> Withdrawn
  InterviewScheduled --> Selected
  InterviewScheduled --> Rejected
  Selected --> [*]
  Rejected --> [*]
  Withdrawn --> [*]
```

| From | Recruiter may choose | Job seeker may choose |
|---|---|---|
| Applied | Under Review | Withdraw |
| Under Review | Shortlisted, Rejected | Withdraw |
| Shortlisted | Interview Scheduled, Rejected | Withdraw |
| Interview Scheduled | Selected, Rejected | Nothing |
| Selected, Rejected, Withdrawn | Nothing: final | Nothing |

Choices I made, which you can change:

- Your workflow showed rejection only at the end. I also allow it after review, because you asked for "shortlist or reject".
- After withdrawing, a job seeker cannot apply to the same job again.
- A job with applications can be **closed but not deleted**, so applicants keep their history.

An invalid step returns **409 Conflict**. The update also requires that the status has not changed since we read it, so two open tabs cannot overwrite each other.

---

## 11. REST API specification

Base path: `/api/v1`. "v1" lets us change the API later without breaking old clients.

| Method | Used for | Example |
|---|---|---|
| GET | Read | List jobs |
| POST | Create | Apply |
| PATCH | Change some fields | Update a status |
| DELETE | Remove | Delete a job |

| Method and path | Purpose | Who | Success | Main errors |
|---|---|---|---|---|
| GET `/health` | Is the API running? | Everyone | 200 | 503 |
| POST `/auth/register` | Create account | Visitor | 201 | 400, 409 |
| POST `/auth/login` | Log in | Visitor | 200 | 400, 401, 429 |
| POST `/auth/logout` | Clear cookie | Everyone | 200 | |
| GET `/auth/me` | Current user | Logged in | 200 | 401 |
| GET, PATCH `/users/me` | Read, edit own profile | Logged in | 200 | 400, 401 |
| GET, PATCH `/companies/me` | Read, edit own company | Recruiter | 200 | 400, 401, 403, 404 |
| GET `/jobs` | Search open jobs | Everyone | 200 | 400 |
| GET `/jobs/:id` | Job details | Everyone | 200 | 400, 404 |
| POST `/jobs` | Create job | Recruiter | 201 | 400, 401, 403 |
| PATCH `/jobs/:id` | Edit, close or reopen job | Owner recruiter | 200 | 400, 401, 403, 404 |
| DELETE `/jobs/:id` | Delete a job without applications | Owner recruiter | 204 | 401, 403, 404, 409 |
| GET `/recruiter/jobs` | Own jobs | Recruiter | 200 | 401, 403 |
| GET `/recruiter/stats` | Own statistics | Recruiter | 200 | 401, 403 |
| POST `/jobs/:id/applications` | Apply | Job seeker | 201 | 400, 401, 403, 404, 409 |
| GET `/jobs/:id/applications` | Applicants for a job | Owner recruiter | 200 | 401, 403, 404 |
| GET `/applications/me` | My applications | Job seeker | 200 | 401, 403 |
| GET `/applications/:id` | One application | Applicant or owner recruiter | 200 | 401, 403, 404 |
| PATCH `/applications/:id/status` | Move to next stage | Owner recruiter | 200 | 400, 401, 403, 404, 409 |
| PATCH `/applications/:id/withdraw` | Withdraw | Applicant | 200 | 401, 403, 404, 409 |
| GET `/admin/users` | List users | Admin | 200 | 401, 403 |
| PATCH `/admin/users/:id` | Block or unblock | Admin | 200 | 400, 401, 403, 404 |
| GET `/admin/jobs` | List all jobs | Admin | 200 | 401, 403 |
| PATCH `/admin/jobs/:id` | Close a job | Admin | 200 | 400, 401, 403, 404 |
| GET `/admin/stats` | Platform statistics | Admin | 200 | 401, 403 |

Job search example: `GET /api/v1/jobs?keyword=react&location=hyderabad&type=full-time&experience=0&page=1&limit=10`. Here `experience=0` means "jobs I can apply for with 0 years".

### Status codes

| Code | Meaning | Simple version |
|---|---|---|
| 200 / 201 / 204 | OK / Created / No content | It worked |
| 400 | Bad request | Your input is wrong |
| 401 | Unauthenticated | I do not know who you are |
| 403 | Forbidden | I know you, but you may not |
| 404 | Not found | It does not exist |
| 409 | Conflict | It clashes with existing data |
| 429 | Too many requests | Slow down |
| 500 / 503 | Server error / unavailable | Our fault, not yours |

Request bodies, response bodies and examples will be written in `docs/API_DOCUMENTATION.md` as each API is built, so that they match the real code.

---

## 12. Folder structure

```text
job-portal/
├── frontend/
│   ├── src/
│   │   ├── assets/        images and icons
│   │   ├── components/    reusable interface pieces
│   │   ├── context/       logged-in user
│   │   ├── hooks/         reusable logic
│   │   ├── layouts/       page frames
│   │   ├── pages/         one file per screen
│   │   ├── routes/        URLs and protected routes
│   │   ├── services/      API calls
│   │   ├── utils/         small helpers, such as date format
│   │   ├── App.jsx
│   │   └── main.jsx       where React starts
│   ├── index.html
│   ├── vite.config.js     includes the development proxy
│   ├── vercel.json        forwards /api and supports page refresh
│   ├── package.json
│   └── .env.example
├── backend/
│   ├── src/
│   │   ├── config/        database and environment settings
│   │   ├── controllers/   HTTP in, HTTP out
│   │   ├── middleware/    login, role, validation, errors
│   │   ├── models/        Mongoose schemas
│   │   ├── routes/        URL to controller
│   │   ├── services/      business rules
│   │   ├── utils/         helpers, such as AppError
│   │   ├── validators/    Zod rules
│   │   ├── app.js         builds and exports Express; Vercel uses this
│   │   └── server.js      starts a local server; laptop only
│   ├── scripts/           seed data, create admin
│   ├── tests/
│   ├── package.json
│   └── .env.example
├── docs/                  API, database, deployment, testing, OpenAPI, Postman
├── .github/workflows/     CI
├── .gitignore             files Git must never save
├── CLAUDE.md              working rules for future sessions
├── PROJECT_ROADMAP.md     this file
├── PROJECT_NOTES.md       your study notes
├── PROJECT_PROGRESS.md    what is finished
├── INTERVIEW_GUIDE.md     questions and answers
└── README.md              first page a visitor sees
```

Changes from your suggested structure:

- **Two start files.** `app.js` creates the app without listening on a port, so Vercel and the tests can import it. `server.js` runs it on your laptop.
- **`backend/scripts/`** holds commands run by hand.
- **`frontend/vercel.json`** is needed. A backend one may not be; see section 15.
- Four documents (API, database, deployment, testing) go in `docs/` to keep the main folder readable.

---

## 13. Security, testing and way of working

### Security

| Threat | Defence | Phase |
|---|---|---|
| Stolen database reveals passwords | bcrypt hashes | 5 |
| Token stolen by a script (XSS) | HttpOnly cookie; React escapes text by default | 5, 7 |
| CSRF | `SameSite=Lax`, Origin check | 5 |
| Editing another person's data (IDOR) | Ownership checks | 5, 6 |
| Registering as admin | Server accepts only two roles | 5 |
| NoSQL injection, such as `{"$ne": null}` as a password | Zod requires plain strings | 5 |
| Password guessing | Rate limit on login | 5 |
| Other websites calling the API from a browser | CORS allows only our addresses | 5 |
| Leaked secrets | `.env` in `.gitignore`; secrets stored in Vercel | 2, 12 |
| Error messages revealing internals | Generic 500 message; details only in logs | 4 |

Known weakness: a simple in-memory rate limit is **not shared** between Vercel's function instances and resets when they restart. It slows attackers but is not a strict limit. A strict one needs a shared store.

### Testing

| Type | Tool | Checks |
|---|---|---|
| Unit | Jest | One rule, such as status transitions |
| Integration | Jest + Supertest + temporary MongoDB | Request, middleware, database and response together |
| Manual API | Postman | Exploring and demonstrating |
| Manual end-to-end | Browser | Complete user journeys |

Tests are written **with** each feature from Phase 4, not saved until Phase 9. Tests never use your real database.

Test cases we must have: registration, duplicate email, wrong password, missing/fake/expired token, wrong role, wrong owner, job CRUD, bad input, duplicate application, valid and invalid status changes, withdrawal, and a database failure.

**Where tests run.** They need a MongoDB download that is blocked in this cloud environment **[Checked]**. You can run them on your computer and in GitHub Actions, or allow the `fastdl.mongodb.org` host for this environment. I will not report a test as passed unless it ran.

### Agile

Work is split into short **sprints**, each ending with something that works.

| Sprint | Goal | Phases |
|---|---|---|
| 0 | Plan, concepts, tools | 0, 1, 2 |
| 1 | A user can register and log in through the API | 3, 4, 5 |
| 2 | Complete job and application APIs | 6 |
| 3 | Complete website connected to the API | 7, 8 |
| 4 | Tested, automated and deployed | 9, 10, 11, 12 |
| 5 | Admin and interview practice | Additional |

Example **user story**: *As a job seeker, I want to see my application's status so that I know what happens next.*
Its **acceptance criteria**: only my applications appear; each shows the job, date and status; an empty list shows a helpful message.

In an interview, say you worked **alone using Agile practices**: a backlog, short sprints and acceptance criteria. Do not claim a Scrum team.

---

## 14. Phase-by-phase roadmap

Hours are **[Estimate]** for a beginner who types the code and answers the questions. Total: **about 91 hours**.

Two changes to the order you gave, both to reduce risk:

- **Git starts in Phase 2**, so that history shows real progress. Phase 10 teaches the advanced parts.
- **A tiny test deployment happens in Phase 4**, so that deployment surprises appear early rather than the night before your interview.

### Phase 0: Planning (2 h)

- **Purpose:** agree what we are building.
- **Prerequisites:** none.
- **Expected output:** this roadmap, approved.
- **Checklist:**
  - [ ] I can say the problem in two sentences
  - [ ] I can name the three roles
  - [ ] I know which features come first

### Phase 1: Fundamental concepts (6 h)

- **Purpose:** learn the words used everywhere else: client-server, HTTP, methods, status codes, JSON, REST, CRUD, SQL and NoSQL, async/await, authentication and authorization, environment variables.
- **Prerequisites:** basic JavaScript: variables, functions, arrays, objects.
- **Expected output:** notes in `PROJECT_NOTES.md` and small practice scripts.
- **Checklist:**
  - [ ] I can explain what happens after typing a URL
  - [ ] I can explain 401 and 403
  - [ ] I can write an `async` function that handles an error

### Phase 2: Environment setup (4 h)

- **Purpose:** install and connect the tools.
- **Prerequisites:** Phase 1, an email address, admin access to your computer.
- **Expected output:** Node.js, Git, VS Code and Postman installed; Atlas cluster and GitHub repository created; first commit.
- **Checklist:**
  - [ ] `node -v` and `git --version` print versions
  - [ ] `.env` is ignored by Git
  - [ ] First commit is on GitHub

### Phase 3: Database design (5 h)

- **Purpose:** decide what data looks like before writing features.
- **Prerequisites:** Phase 2, a working Atlas connection.
- **Expected output:** four models, indexes, seed script, `docs/DATABASE_DESIGN.md`.
- **Checklist:**
  - [ ] Sample data is visible in Atlas
  - [ ] Inserting a duplicate application fails
  - [ ] I can draw the relationships from memory

### Phase 4: Backend foundation (9 h)

- **Purpose:** build the frame every API uses.
- **Prerequisites:** Phase 3.
- **Expected output:** Express app, database connection, validation, error handling, read-only job list with pagination, first tests, and a **tiny test deployment** proving Express, forwarding and cookies on Vercel.
- **Checklist:**
  - [ ] `/health` works locally and on Vercel
  - [ ] A test cookie survives a refresh on the deployed address
  - [ ] An unknown URL returns our JSON error
  - [ ] I can trace a request through every layer

### Phase 5: Authentication and security (9 h)

- **Purpose:** know who is calling and what they may do.
- **Prerequisites:** Phase 4.
- **Expected output:** register, login, logout, current user, role checks, security middleware, tests.
- **Checklist:**
  - [ ] Atlas shows a hash, not a password
  - [ ] Fake and expired tokens return 401
  - [ ] The wrong role returns 403
  - [ ] I can explain the login flow without notes

### Phase 6: Job and recruitment APIs (10 h)

- **Purpose:** the main business features.
- **Prerequisites:** Phase 5.
- **Expected output:** profile, job, application, status and statistics APIs; tests; API documentation; Postman collection.
- **Checklist:**
  - [ ] A second application returns 409
  - [ ] An invalid status change returns 409
  - [ ] Another recruiter's job returns 403
  - [ ] The whole hiring journey works in Postman

### Phase 7: Frontend (14 h)

- **Purpose:** learn React, then build the pages.
- **Prerequisites:** Phase 6; basic HTML and CSS.
- **Expected output:** responsive pages and reusable components. Phases 7 and 8 overlap: each page is connected to the real API soon after it is built.
- **Checklist:**
  - [ ] I can explain props, state and effects
  - [ ] Pages work at 360 px width
  - [ ] Forms have labels and error messages

### Phase 8: Integration (8 h)

- **Purpose:** connect every page to the real backend.
- **Prerequisites:** Phase 7.
- **Expected output:** login state, protected routes, working search, application and status screens. No fake data.
- **Checklist:**
  - [ ] Refreshing keeps me logged in
  - [ ] A recruiter's update appears for the job seeker after reloading
  - [ ] The site shows a clear message when the backend is off

### Phase 9: Testing and debugging (7 h)

- **Purpose:** prove it works, and learn to find bugs.
- **Prerequisites:** Phase 8.
- **Expected output:** full backend test run with real results, end-to-end checklist, `docs/TESTING_GUIDE.md`.
- **Checklist:**
  - [ ] All tests in section 13 pass
  - [ ] I found and fixed a deliberately added bug
  - [ ] I can use the browser's Network tab

### Phase 10: Git, GitHub and Agile (3 h)

- **Purpose:** work the way teams work.
- **Prerequisites:** Git use since Phase 2.
- **Expected output:** a feature branch, a pull request, a solved merge conflict, a written backlog.
- **Checklist:**
  - [ ] I resolved a conflict myself
  - [ ] Commit messages explain the change

### Phase 11: CI/CD (2 h)

- **Purpose:** check every change automatically.
- **Prerequisites:** tests and a GitHub repository.
- **Expected output:** GitHub Actions running install, lint, tests and build.
- **Checklist:**
  - [ ] A broken test makes CI fail
  - [ ] I can explain CI and CD in one sentence each

### Phase 12: Production deployment (6 h)

- **Purpose:** a public, tested website.
- **Prerequisites:** Phase 9, and CI passing if Phase 11 is done.
- **Expected output:** live frontend and backend, verified, plus `docs/DEPLOYMENT_GUIDE.md` and README screenshots.
- **Checklist:**
  - [ ] The full journey works on the live site, on a phone and a desktop
  - [ ] Refreshing `/jobs` does not show 404
  - [ ] No secret is in Git or in browser code

### Additional work

- **Final interview preparation (6 h, included in the total):** 100+ questions, introductions, mock interviews, cheat sheet.
- **Admin module (about 8 h, not included in the total):** starts only after the job seeker and recruiter journeys work.

**After every phase** you get key concepts, interview questions, common mistakes, short revision notes and one small assignment. We continue only when the phase works and you can explain it.

---

## 15. Deployment architecture

```mermaid
flowchart TD
  DEV["Your laptop"] -->|"git push"| GH["GitHub repository"]
  GH --> CI["GitHub Actions: lint, test, build"]
  GH -->|"root folder: frontend"| FE["Vercel project 1: React files"]
  GH -->|"root folder: backend"| BE["Vercel project 2: Express as a function"]
  USER["User's browser"] -->|"HTTPS"| FE
  FE -->|"forwards /api requests"| BE
  BE -->|"encrypted connection"| DB[("MongoDB Atlas")]
  ENV["Vercel environment variables: database address, JWT secret"] -.-> BE
```

**Why does Atlas host the database, not Vercel?** A Vercel Function starts when needed and may stop afterwards, so it has no permanent disk. A database must run continuously and keep its files. Atlas is built for that.

### Traditional server and serverless

| | Traditional server | Vercel Function |
|---|---|---|
| Running | All the time, like your own car | When needed, like a taxi |
| First request after a quiet period | Fast | Can be slower: a **cold start** |
| Memory between requests | Kept | May disappear; never depend on it |
| Scaling | You add servers | The platform adds instances |

### Checked facts that shape the design

| Fact | Effect on our project |
|---|---|
| Vercel supports Express without extra configuration when a recognised file exports the app. Its source checks `app`, `index`, `server`, then `src/app`, `src/index`, `src/server` | We export the app from `src/app.js`. We expect no backend `vercel.json` |
| `express.static()` is ignored on Vercel | Swagger's page normally uses it, so Swagger UI may need another method. **[To test]** |
| Supported Node.js versions are 26 (default), 24 and 22 | We set `"node": "24.x"` in `package.json` |
| Hobby plan: 300 seconds maximum duration, 2 GB memory; standard 4.5 MB request body | Enough for JSON; one reason we do not upload files |
| Hobby is for personal or non-commercial use | Suitable for a student portfolio |
| Vercel's outgoing addresses change unless you pay for static ones | Atlas must allow `0.0.0.0/0`. The database password is then the main protection, so it must be long and random |
| Free Atlas cluster: 0.5 GB storage, 500 connections, 100 operations per second | Enough for a demo. We must reuse connections |
| Vercel offers `attachDatabasePool` to close idle MongoDB connections | We reuse one Mongoose connection. Using this helper with Mongoose is **[To test]** |
| A Vite single-page app needs a rewrite to `index.html` | Set in `frontend/vercel.json`, **after** the `/api` rule |

### Cost

The plan uses free tiers of Vercel, Atlas and GitHub. I will ask before anything that needs payment. Free limits and terms can change, so we check them again in Phase 12.

---

## 16. Schedule: one week

| Day | Learn | Do |
|---|---|---|
| 1 | The request path in `PROJECT_NOTES.md` | Run the project on your computer |
| 2 | Deployment | Push to GitHub, deploy, test the live site |
| 3 | Backend and database | Follow "apply for a job" file by file |
| 4 | Passwords, JWT, cookies, roles | Do the experiments in `PROJECT_NOTES.md` |
| 5 | React: state, effects, context | Follow the search page |
| 6 | Changing the code | Build "withdraw an application" yourself |
| 7 | Interview answers | Two mock interviews |

---

## 17. Essential and optional features

| Essential: resume and core | You asked for it: after the core | Optional: only if time remains |
|---|---|---|
| Register, login, logout | Profiles | Resume file upload |
| Roles and ownership checks | Withdraw application | Email notifications |
| Job CRUD | Dashboards and statistics | Password reset |
| Search, filters, pagination | Swagger UI | Refresh tokens |
| Apply once, track status | Admin module | Saved jobs |
| Status rules | | Automated browser tests |
| Backend tests, CI, deployment | | Atlas Search, dark mode |

Optional features make good answers to "What would you improve?". Describe them as **future work**, never as finished work.

---

## 18. Interview preparation

| Stage | When | Activity |
|---|---|---|
| 1. Explain | Every day | Explain one file aloud in simple English |
| 2. Recall | After each phase | Answer its questions without notes |
| 3. Change | After each phase | Do a small assignment without help |
| 4. Defend | Phase 9 onwards | "Why this, not that?" for each decision |
| 5. Perform | Final days | Timed introductions and mock interviews |

**Topics most likely to be tested, in order of value:** project explanation, request lifecycle, JWT and cookies, 401 and 403, bcrypt, duplicate prevention, ownership checks, MongoDB choice, React state and effects, deployment, scaling.

**Decisions you must be able to defend**

| Question | Short answer |
|---|---|
| Why cookies, not localStorage? | Scripts cannot read an HttpOnly cookie. In return I must handle CSRF |
| Why a unique index if you already check? | Two requests can pass the check together. Only the database can guarantee it |
| Why check the user in the database if the JWT is valid? | A blocked user must lose access before the token expires. It costs one query |
| Why serverless? | No server to maintain and a free tier. The costs are cold starts and careful connection handling |
| Why close, not delete, a job with applicants? | Applicants keep their history |

**Your own story.** Keep a list called "Problems I faced" in `PROJECT_NOTES.md`. Write each real bug, how you found it and how you fixed it. It gives you a true answer to "What challenges did you face?"

Final material, written from the real code: 100+ questions and answers, 30-second, 1-minute and 3-minute introductions, an architecture walkthrough, a mock interview and a cheat sheet.

---

## 19. Risks and limitations

| Risk | What we do |
|---|---|
| The interview comes before we finish | Build Must items first |
| Cookies fail between Vercel projects | Test in Phase 4; fallback is ready |
| Code is copied without understanding | You type it, explain it, and complete an assignment |
| The live demo is slow at first | Open the site a few minutes before; keep screenshots |
| Free tiers have no guaranteed service | Keep a local version ready |
| Free Atlas clusters should not be relied on for backups, and idle ones may be deactivated | Keep the seed script; use the app before the interview |

---

## 20. Completion checklist 

### The project is finished when

- [ ] All **Must** requirements work on the live website
- [ ] Register, post, apply, update and track work from start to finish
- [ ] Permissions and ownership are proven by tests
- [ ] Tests, lint and build pass in GitHub Actions
- [ ] The site works on a phone and a desktop
- [ ] No secrets are in Git or in browser code
- [ ] README has real screenshots and a live link
- [ ] Every resume line is true
- [ ] I can explain any file without notes
- [ ] I have completed two mock interviews

---

## 21. Sources

Checked on 29 December 2026. The Vercel and MongoDB documentation could not be opened directly from this environment, so those facts come from search results that quote the official pages. We will confirm the exact steps on the pages themselves before deploying.

- Vercel: [Express](https://vercel.com/docs/frameworks/backend/express), [Vite](https://vercel.com/docs/frameworks/frontend/vite), [Rewrites](https://vercel.com/docs/routing/rewrites), [Function limits](https://vercel.com/docs/functions/limitations), [Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), [Connection pooling](https://vercel.com/kb/guide/connection-pooling-with-functions), [Static IPs](https://vercel.com/docs/networking/static-ips), [Terms](https://vercel.com/legal/terms)
- MongoDB: [Free cluster limits](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/), [Service limits](https://www.mongodb.com/docs/atlas/reference/atlas-limits/), [Vercel integration](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/)
- Read directly: npm registry package data, [Node.js releases](https://nodejs.org/dist/index.json), the source of the `@vercel/express` 39.0.0 package, and the [Public Suffix List](https://github.com/publicsuffix/list)
