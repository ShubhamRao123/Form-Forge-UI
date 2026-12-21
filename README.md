# FormForge frontend

The frontend is a React, TypeScript, and Vite application. It provides email/password and email-code sign-in, optional Google sign-in, a workspace for folders and forms, a drag-and-drop form builder with public share links, response analytics, and an account profile page.

## Run locally

1. Copy `.env.example` to `.env`.
2. Set `VITE_API_URL` to the backend API base URL (the default is `http://localhost:3000/api`).
3. Set `VITE_GOOGLE_CLIENT_ID` to the Google OAuth web client ID to enable Google sign-in. The same client ID must be configured as `GOOGLE_CLIENT_ID` by the backend.
4. Install dependencies with `npm install`, then run `npm run dev`.

The API client modules are in `src/api/`. Authentication requests are in `auth.ts`, workspace and form requests are in `forms.ts`, and `client.ts` applies the configured API base URL and bearer token.

Static interface copy is loaded from `src/locales/<language>/translation.json`; the profile language preference supports English, Hindi, Kannada, Tamil, Malayalam, Telugu, Bengali, Marathi, and Gujarati.

## Checks

- `npm run build` type-checks and builds the app.
- `npm run lint` checks the frontend source.
