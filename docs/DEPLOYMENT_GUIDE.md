# Deployment guide

**Status: not deployed yet.** These steps follow the official approach, but nobody has completed them for this project. Menu names may differ slightly. Update this file with what really happened.

You create **one database** on Atlas and **two projects** on Vercel from the same GitHub repository.

## 1. Database: MongoDB Atlas

1. Create a free cluster.
2. Under **Database Access**, create a user with a long random password made of letters and digits.
3. Under **Network Access**, allow `0.0.0.0/0`. Vercel's addresses change, so a fixed list does not work on the free plan. The strong password is your protection.
4. Select **Connect**, then **Drivers**, and copy the address. Replace the password placeholder, and add the database name `job-portal` before the `?`:

```text
mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/job-portal?retryWrites=true&w=majority
```

Your computer uses `job-portal-dev`, and the live site uses `job-portal`, so tests and demos stay separate.

## 2. Backend: Vercel project 1

1. In Vercel, choose **Add New**, then **Project**, and import the GitHub repository.
2. Set **Root Directory** to `backend`. The framework should be detected as Express.
3. Add environment variables:

| Name | Value |
|---|---|
| `MONGODB_URI` | The Atlas address from step 1 |
| `JWT_SECRET` | A **new** random secret, not the one from your computer |
| `CLIENT_URL` | The website address. You get it in step 3, so use `http://localhost:5173` for now |

4. Deploy, then open `https://YOUR-BACKEND.vercel.app/api/v1/health`. You should see `"status":"ok"`.

No backend `vercel.json` is needed: Vercel finds `src/app.js` because it imports Express and exports the app.

## 3. Website: Vercel project 2

1. In `frontend/vercel.json`, replace `REPLACE-WITH-YOUR-BACKEND.vercel.app` with your backend address. Commit and push.
2. In Vercel, import the **same repository** again. Set **Root Directory** to `frontend`. The framework should be Vite.
3. Deploy and copy the website address.
4. In the **backend** project, change `CLIENT_URL` to the website address, such as `https://my-site.vercel.app`, and **redeploy** the backend. Variable changes apply only to new deployments.

## 4. Test the live website

- [ ] `/jobs` opens, and refreshing it does not show 404
- [ ] Register a recruiter; refresh; still logged in
- [ ] Post a job
- [ ] In a private window, register a job seeker and apply
- [ ] Applying again is not possible
- [ ] The recruiter changes the status, and the job seeker sees it after refreshing
- [ ] Log out works
- [ ] It works on a phone
- [ ] In developer tools, the `token` cookie shows HttpOnly and Secure

## Problems

| What you see | Check |
|---|---|
| 503 `DATABASE_UNAVAILABLE` | `MONGODB_URI`, and `0.0.0.0/0` in Atlas. The real reason is in the backend project's logs |
| 403 `ORIGIN_NOT_ALLOWED` | `CLIENT_URL` must equal the website address exactly. Did you redeploy? Vercel preview addresses are not allowed by default |
| 500 when logging in | `JWT_SECRET` is missing |
| "Cannot reach the server" | The backend address in `frontend/vercel.json` |
| Backend asks for a Vercel login | Deployment Protection: use the production address, not the long preview address |
| First request is slow | A cold start. This is normal for serverless |
