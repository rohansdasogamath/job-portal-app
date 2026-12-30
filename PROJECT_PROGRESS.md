# Progress

Last updated: 29 December 2026

## Finished and tested

| Part | How it was checked | Result |
|---|---|---|
| Backend API | 41 automated tests on MongoDB 8.3 | Passed |
| API through Postman collection | 25 requests, run with Newman | Passed |
| Website connected to the API | 37 browser checks, phone and desktop | Passed |
| Lint and production build | ESLint, Vite | Passed |

## Not done yet

- [ ] Run it on my own computer with my own Atlas database
- [ ] Push to GitHub and see CI pass
- [ ] Deploy to Vercel, and test that login works there
- [ ] Withdraw an application (I build this myself)
- [ ] Interview questions and mock interviews

## Later

Admin area, dashboards, profiles, Swagger, email, password reset, file upload.

## Changes from the original roadmap

| Roadmap | This version | Reason |
|---|---|---|
| Separate `companies` collection | `companyName` on the user and the job | No company page yet, so one field is enough |
| Withdraw, profiles, dashboards, statistics, Swagger, admin | Left for later | Resume features come first |
| Four documents in `docs/` | API and deployment guides; tests and design are in the README and notes | Avoids repeating the same information |
