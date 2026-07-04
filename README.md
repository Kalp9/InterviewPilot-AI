# Interview AI

Interview AI is a full-stack GenAI interview preparation app with:

- React + Vite frontend
- Express backend
- MongoDB persistence
- Gemini-based report and resume generation
- PDF generation with Puppeteer

## Local Setup

### Requirements

- Node.js 20 or newer
- npm
- MongoDB connection string
- Google Gemini API key

This project was verified locally with Node.js `v22.14.0` and npm `10.9.2`.

### Backend

```bash
cd Backend
npm install
```

Create `Backend/.env` from `Backend/.env.example` and fill in real values:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=your_mongodb_uri
GOOGLE_GENAI_API_KEY=your_gemini_api_key
JWT_SECRET=your_long_random_secret
GEMINI_MODEL=gemini-3-flash-preview
CORS_ORIGIN=http://localhost:5173
```

Run the backend:

```bash
npm run dev
```

Health check:

```text
http://localhost:3000/health
```

### Run Both Apps Together

From the project root:

```bash
npm install
npm run dev
```

This starts:

- Backend: `http://localhost:3000`
- Frontend: `http://127.0.0.1:5173`

### Frontend

```bash
cd Frontend
npm install
```

Create `Frontend/.env` from `Frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:3000
```

Run the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## Production Deployment

Deploy the backend and frontend as separate services.

### Backend Environment Variables

```env
PORT=3000
NODE_ENV=production
MONGO_URI=your_mongodb_uri
GOOGLE_GENAI_API_KEY=your_gemini_api_key
JWT_SECRET=your_long_random_secret
GEMINI_MODEL=gemini-3-flash-preview
CORS_ORIGIN=https://your-frontend-domain.com
```

Backend commands:

```bash
npm install
npm start
```

### Frontend Environment Variables

```env
VITE_API_BASE_URL=https://your-backend-domain.com
```

Frontend commands:

```bash
npm install
npm run build
```

Deploy `Frontend/dist` as the static build output.

## Notes For Cross-Domain Auth

The app uses an HTTP-only cookie named `token`.

- In development, cookies use `sameSite=lax` and `secure=false`.
- In production, cookies use `sameSite=none` and `secure=true`.
- Because credentials are used, `CORS_ORIGIN` must be the exact frontend URL, not `*`.

## Changes Made During Setup

- Installed backend dependencies and frontend dependencies.
- Added `nodemon` as a backend dev dependency.
- Added `npm start` for backend deployment.
- Changed backend port handling from hardcoded `3000` to `process.env.PORT || 3000`.
- Added `/health` endpoint for deployment checks.
- Changed backend CORS from hardcoded `http://localhost:5173` to env-driven `CORS_ORIGIN` / `CLIENT_URL`.
- Changed frontend API clients from hardcoded `http://localhost:3000` to `VITE_API_BASE_URL`.
- Added secure HTTP-only auth cookie options for production.
- Added startup validation for `MONGO_URI`.
- Added runtime validation for `JWT_SECRET`.
- Added `GEMINI_MODEL` support so the Gemini model can be changed without code edits.
- Added `Backend/.env.example` and `Frontend/.env.example`.
- Added a generated `JWT_SECRET` to local `Backend/.env`; the secret value is not documented here.
- Ran safe `npm audit fix` in both apps; both dependency trees now report `0 vulnerabilities`.
- Fixed frontend lint errors by splitting React contexts into separate files.
- Fixed auth API helpers so request failures are not silently swallowed.
- Updated login/register navigation so users are redirected only after a successful request.
- Removed duplicate interview report fetching from the interview page.
- Added a root `package.json` with `npm run dev` to run backend and frontend together.
- Added root `concurrently` dev dependency and root `.gitignore`.
- Added unique JWT IDs so logout followed by immediate login does not reuse a blacklisted token.
- Added retry handling for temporary Gemini failures such as `503 UNAVAILABLE`.
- Added JSON API error responses so failed AI calls do not return an HTML error page.
- Added resume upload validation for interview report generation.
- Restricted generated resume PDF access to the owner of the interview report.

## Verification Completed

- `Frontend`: `npm run lint` passes.
- `Frontend`: `npm run build` passes.
- `Backend`: `npm audit --audit-level=high` reports `0 vulnerabilities`.
- `Frontend`: `npm audit --audit-level=high` reports `0 vulnerabilities`.
- `Backend`: started with `npm start`, connected to MongoDB, and returned `{"status":"ok"}` from `/health`.
- `Frontend`: started with Vite and returned HTTP `200` from `http://127.0.0.1:5173/`.
- `Root`: `npm run dev` starts backend and frontend together.
- API auth flow tested: register, get current user, logout, login again, and get current user after login.
- Interview report flow tested: one Gemini report generation returned `201` with a full interview report, report fetch by ID returned `200`, and report list returned `200`.
- Gemini was also observed returning temporary `503 UNAVAILABLE`; the backend now retries and returns JSON `{ "message": "External AI service is temporarily unavailable. Please try again." }` if the provider remains unavailable.

The frontend build still prints Sass deprecation warnings for existing `darken()` / `lighten()` calls. They do not block the build, but those styles should be migrated to `color.adjust()` before Dart Sass 3.0.
