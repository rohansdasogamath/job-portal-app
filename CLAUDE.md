# Working rules for this project

- The user is a beginner preparing for an interview. Explain in simple English and connect answers to the actual code.
- `backend/` is an Express 5 API (ES modules). `frontend/` is React with Vite and Tailwind 4. Node.js 24.
- Request path: route, `validate`/`authenticate`/`authorize`, controller, service, model. Business rules belong in services.
- Controllers read input only from `req.valid`.
- Status rules exist twice: `backend/src/services/applicationStatus.js` (the real rule) and `NEXT_STATUSES` in `frontend/src/utils/labels.js` (buttons only). Change both.
- `backend/src/app.js` must keep its default export and its direct `import express`: Vercel uses them to find the app.
- "Withdraw an application" is the user's own exercise. Guide, but do not write it unless asked.
- Before calling work finished, run `npm run lint` and `npm test` in `backend/`, and `npm run lint` and `npm run build` in `frontend/`. Never report a result that did not run.
- Update `PROJECT_PROGRESS.md` after each milestone. Never commit `.env` files.
