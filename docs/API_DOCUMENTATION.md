# API documentation

Base address on your computer: `http://localhost:5000/api/v1`

- Send and receive JSON.
- Login sets an HttpOnly cookie named `token`, valid for one day. Browsers and Postman send it back automatically.
- Success: `{ "success": true, "data": ..., "meta": ... }`. `meta` appears only for job search.
- Failure: `{ "success": false, "error": { "code": "...", "message": "...", "details": [...] } }`. `details` appears only for validation errors: `{ "field", "message" }`.

## Endpoints

| Method and path | Who | Body | Success | Specific errors |
|---|---|---|---|---|
| GET `/health` | Everyone | | 200 | 503 |
| POST `/auth/register` | Everyone | `name`, `email`, `password`, `role`, `companyName` | 201 user | 400, 409 `EMAIL_TAKEN` |
| POST `/auth/login` | Everyone | `email`, `password` | 200 user | 400, 401 `INVALID_CREDENTIALS`, 403 `ACCOUNT_BLOCKED`, 429 |
| POST `/auth/logout` | Everyone | | 200 | |
| GET `/auth/me` | Logged in | | 200 user | 401 |
| GET `/jobs` | Everyone | | 200 list and `meta` | 400 |
| GET `/jobs/:id` | Everyone | | 200 job | 400, 404 |
| POST `/jobs` | Recruiter | Job fields | 201 job | 400, 401, 403 |
| PATCH `/jobs/:id` | Owner recruiter | Any job fields, `status` | 200 job | 400, 401, 403, 404 |
| DELETE `/jobs/:id` | Owner recruiter | | 204 | 401, 403, 404, 409 `JOB_HAS_APPLICATIONS` |
| GET `/recruiter/jobs` | Recruiter | | 200 own jobs with `applicantCount` | 401, 403 |
| POST `/jobs/:id/applications` | Job seeker | `coverLetter` (optional) | 201 application | 401, 403, 404, 409 `DUPLICATE_APPLICATION`, 409 `JOB_CLOSED` |
| GET `/jobs/:id/applications` | Owner recruiter | | 200 `{ job, applications }` | 401, 403, 404 |
| GET `/applications/me` | Job seeker | | 200 list | 401, 403 |
| GET `/applications/:id` | Its applicant, or the job's owner | | 200 application | 401, 403, 404 |
| PATCH `/applications/:id/status` | Owner recruiter | `status` | 200 application | 400, 401, 403, 404, 409 `INVALID_STATUS_CHANGE`, 409 `STATUS_CHANGED` |

Any endpoint can also return 403 `ORIGIN_NOT_ALLOWED` (another website tried to change data), 500 `SERVER_ERROR` or 503 `DATABASE_UNAVAILABLE`.

## Fields

| Field | Rule |
|---|---|
| `name` | 2 to 80 characters |
| `password` | At least 8 characters, at most 72 bytes |
| `role` | `jobseeker` or `recruiter` |
| `companyName` | Required for recruiters |
| `title` | 3 to 120 characters |
| `description` | 20 to 5000 characters |
| `location` | 2 to 80 characters |
| `employmentType` | `full-time`, `part-time`, `internship`, `contract` |
| `minExperience` | Whole years, 0 to 40. Default 0 |
| `skills` | List of up to 20 texts |
| Job `status` | `open` or `closed` |
| `coverLetter` | Up to 2000 characters |
| Application `status` | `applied`, `under_review`, `shortlisted`, `interview_scheduled`, `selected`, `rejected` |

## Job search

`GET /jobs?keyword=react&location=pune&type=full-time&experience=0&page=1&limit=10`

`experience=0` means "jobs that ask for 0 years or less". `limit` is at most 50. Only open jobs are returned, newest first.

## Allowed status changes

| From | To |
|---|---|
| `applied` | `under_review` |
| `under_review` | `shortlisted`, `rejected` |
| `shortlisted` | `interview_scheduled`, `rejected` |
| `interview_scheduled` | `selected`, `rejected` |

## Example

Request: `POST /jobs/66f0.../applications`

```json
{ "coverLetter": "I enjoy backend work." }
```

Response: 201

```json
{
  "success": true,
  "data": {
    "id": "66f1...",
    "job": "66f0...",
    "applicant": "66ef...",
    "coverLetter": "I enjoy backend work.",
    "status": "applied",
    "statusHistory": [{ "status": "applied", "changedAt": "2026-12-29T10:00:00.000Z" }],
    "createdAt": "2026-12-29T10:00:00.000Z",
    "updatedAt": "2026-12-29T10:00:00.000Z"
  }
}
```
