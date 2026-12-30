# How the code works

Use this file to find your way. Open the named files while you read.

## The one path to remember

Every feature travels the same way. If you understand this path for one feature, you understand the project.

```text
Page -> service (frontend) -> route -> middleware -> controller -> service (backend) -> model -> MongoDB
```

### Example: what happens when I click "Send application"?

| Step | File | What happens |
|---|---|---|
| 1 | `frontend/src/pages/JobDetails.jsx` | `ApplyForm` runs `handleSubmit` |
| 2 | `frontend/src/services/applicationService.js` | `applyToJob` sends `POST /api/v1/jobs/:id/applications` |
| 3 | `frontend/vite.config.js` | The proxy forwards it to the backend on port 5000 |
| 4 | `backend/src/app.js` | Security, JSON and cookie middleware run. The database is ready |
| 5 | `backend/src/routes/jobRoutes.js` | The URL matches. `jobSeekerOnly` and `validate` run |
| 6 | `backend/src/middleware/auth.js` | `authenticate` (who are you?) and `authorize` (are you allowed?) |
| 7 | `backend/src/controllers/applicationController.js` | `apply` takes the checked input |
| 8 | `backend/src/services/applicationService.js` | Is the job open? Then create the application |
| 9 | `backend/src/models/Application.js` | The unique index rejects a second application |
| 10 | Back in `JobDetails.jsx` | `onSent` updates state, and React shows "You applied" |

## Which file should I open?

| Question | File |
|---|---|
| How is a password stored? | `backend/src/services/authService.js` |
| Where is the login cookie created? | `backend/src/controllers/authController.js` |
| How does the backend know who I am? | `backend/src/middleware/auth.js` |
| Why can I not edit another recruiter's job? | `getOwnedJob` in `backend/src/services/jobService.js` |
| Which status changes are allowed? | `backend/src/services/applicationStatus.js` |
| How do search and pages work? | `searchJobs` in `backend/src/services/jobService.js` |
| Where are inputs checked? | `backend/src/validators/` |
| How do errors become messages? | `backend/src/middleware/errors.js` |
| How do I stay logged in after a refresh? | `frontend/src/context/AuthProvider.jsx` |
| How does a page load its data? | `frontend/src/hooks/useFetch.js` |
| Which page belongs to which URL? | `frontend/src/routes/AppRoutes.jsx` |

## Ideas worth understanding well

**Hash, not encryption.** Encryption can be reversed with a key. A bcrypt hash cannot be reversed: at login we hash the typed password the same way and compare.

**401 or 403?** 401: I do not know who you are. 403: I know you, but you may not do this.

**Why does the database prevent duplicates?** Two clicks can arrive together, and both would find "no earlier application". Only the unique index is safe. The test "allows only one when many requests arrive together" proves it.

**Role is not enough.** Every recruiter has the recruiter role. We also compare the job's `recruiter` with the logged-in user.

**The buttons are not the security.** React hides buttons to help the user. The backend checks everything again, because anyone can send requests with Postman.

**Why two start files?** `app.js` builds the app. `server.js` starts it on your computer. Vercel and the tests import `app.js` directly.

**Why is `companyName` copied into each job?** Job lists then need one query, not two. The cost: if a company changes its name, old jobs keep the old name.

**Why do page filters live in the URL?** You can refresh, share the link and use the Back button.

## Small experiments

Change one thing, see what breaks, then undo it with `git restore <file>`.

1. In `jobRoutes.js`, remove `recruiterOnly` from the POST route. Create a job. Read the error in the backend terminal.
2. In `applicationStatus.js`, allow `applied` to move to `selected`. Run `npm test`. Which tests fail, and why?
3. Change `JWT_SECRET` in `.env` and restart. Why are you logged out?
4. In the browser, open Developer tools, then Network. Log in and find the `Set-Cookie` header.

## Your own feature

Build this yourself: **withdraw an application**.

- Rule: possible from applied, under review or shortlisted; only by the applicant.
- You will change: `applicationStatus.js`, `applicationService.js`, the controller, the route, `labels.js`, `ApplicationStatus.jsx` and `MyApplications.jsx`.
- Be careful: the recruiter must not be able to choose "withdrawn".
- Finish with a test.

## Problems I faced

Write each real bug here: what happened, how you found it, how you fixed it. This becomes your honest answer to "What challenges did you face?"
