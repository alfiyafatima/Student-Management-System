# Student Management System

A full-stack Student Management System built with a React + Vite frontend and an Express + Prisma backend.

The project supports role-based access for Admin, Teacher, and Student users, and includes features for student, teacher, course, attendance, grade, fee, enrollment, and chatbot support.

**Live Demo:** [student-management-system-zeta.vercel.app](https://student-management-system-zeta.vercel.app/)

---

## Project Structure

- `backend/` - Express + Prisma backend
  - `src/server.js` - main server entry point
  - `src/routes/` - API route definitions
  - `src/controllers/` - request handlers for auth, students, teachers, courses, enrollments, attendance, grades, fees, chatbot
  - `src/middleware/` - authentication and error handling
  - `src/utils/` - token handling and ownership helpers
  - `prisma/` - Prisma schema, migrations, and database config
- `frontend/` - React + Vite frontend
  - `src/App.jsx` - application routes and protected route handling
  - `src/features/` - feature pages for auth, dashboard, students, teachers, courses, attendance, grades, fees, enrollments
  - `src/lib/api.js` - shared Axios API client with `withCredentials`
  - `src/layouts/` - application layout
  - `src/routes/` - route guards and unauthorized page

---

## Tech Stack

- Frontend: React, Vite, Redux Toolkit, React Router, React Hook Form, Tailwind CSS
- Backend: Node.js, Express, Prisma, PostgreSQL, JWT, bcrypt
- Database: PostgreSQL via Prisma
- Extras: GROQ-based generative AI chatbot integration via role-aware tool calls

---

## Resume-Ready Summary

Built and deployed a full-stack Student Management System with role-based access for administrators, teachers, and students. Developed a React/Vite dashboard backed by an Express, Prisma, and PostgreSQL API, with JWT cookie authentication, academic record management, and an AI-assisted chatbot.

---

## Prerequisites

- Node.js 18+ installed
- PostgreSQL accessible via a connection string
- Yarn or npm installed

---

## Backend Setup

1. Open a terminal in `backend/`

```bash
cd backend
npm install
```

2. Copy the example environment file and update values:

```bash
cp .env.example .env
```

3. Update `.env` with your PostgreSQL connection settings and a secure JWT secret.

4. Generate Prisma client and run migrations:

```bash
npm run prisma:generate
npm run prisma:migrate
```

5. Optionally run Prisma Studio:

```bash
npm run prisma:studio
```

6. Start the backend server:

```bash
npm run dev
```

The backend listens on `http://localhost:5000` by default.

### Backend Environment Variables

The backend loads configuration from `.env`:

- `DATABASE_URL` - PostgreSQL connection string for runtime
- `DIRECT_URL` - optional unpooled connection used by migrations
- `PORT` - server port (default: `5000`)
- `NODE_ENV` - environment mode (`development` / `production`)
- `JWT_SECRET` - secret used to sign auth tokens
- `JWT_EXPIRES_IN` - JWT expiration time (default: `7d`)
- `CLIENT_URL` - frontend origin for CORS
- `GROQ_API_KEY` - API key for the GROQ chat completions endpoint

---

## Frontend Setup

1. Open a terminal in `frontend/`

```bash
cd frontend
npm install
```

2. Start the frontend dev server:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173` by default.

### Frontend Notes

- `src/lib/api.js` configures Axios with `baseURL: '/api'` and `withCredentials: true`.
- The app depends on the backend cookie-based auth flow, so the backend must be running and CORS must allow `http://localhost:5173`.

---

## Running the Full App

1. Start the backend in `backend/`:

```bash
npm run dev
```

2. Start the frontend in `frontend/`:

```bash
npm run dev
```

3. Open the app in the browser:

```text
http://localhost:5173
```

The frontend will call backend APIs under `/api`, so both servers should be running together.

---

## Deployment

The application is deployed as two services:

- **Frontend:** Vercel (React + Vite)
- **Backend:** Render Web Service (Express + Prisma)
- **Database:** PostgreSQL / Neon

### Backend service

1. Create a new Web Service on Render.
2. Set the root directory to `backend`.
3. Choose `Node` and set the build command to:

```bash
npm ci && npx prisma generate && npx prisma migrate deploy
```

4. Set the start command to:

```bash
npm start
```

5. Add these environment variables in Render:

- `DATABASE_URL`
- `NODE_ENV=production`
- `JWT_SECRET`
- `JWT_EXPIRES_IN=7d`
- `CLIENT_URL=https://<your-frontend-url>`
- `GROQ_API_KEY`

Render will automatically provide `PORT`.

### Frontend service

1. Import the repository into Vercel.
2. Set the root directory to `frontend`.
3. Vercel will detect Vite. Use the build command:

```bash
npm run build
```

4. Set the output directory to:

```text
dist
```

5. Add this environment variable:

- `VITE_API_URL=https://<your-backend-url>/api`

### Notes

- `VITE_API_URL` is embedded during the Vercel build, so redeploy the frontend after changing it.
- Set `CLIENT_URL` in Render to the exact Vercel production URL, including `https://` and without a trailing slash.
- The app uses secure HTTP-only cookies. When the frontend and backend use different site domains, users must allow third-party cookies. A custom domain or a Vercel API rewrite can avoid this browser restriction.

---

## API Overview

The backend exposes the following main API groups:

- `POST /api/auth/register` - register a new user
- `POST /api/auth/login` - login and receive auth cookie
- `POST /api/auth/logout` - clear auth cookie
- `GET /api/auth/me` - get current user profile
- `GET /api/students` - student data routes
- `GET /api/teachers` - teacher data routes
- `GET /api/courses` - course data routes
- `GET /api/enrollments` - enrollment routes
- `GET /api/attendance` - attendance routes
- `GET /api/grades` - grade routes
- `GET /api/fees` - fee routes
- `POST /api/chatbot` - chatbot endpoint using GROQ / OpenAI-style tool calls

Protected routes require a valid JWT cookie.

---

## Chatbot Integration

This project includes a role-aware GROQ chatbot endpoint in `backend/src/controllers/chatbot.controller.js` and `backend/src/routes/chatbot.routes.js`.

- Uses `https://api.groq.com/openai/v1/chat/completions`
- Sends a system prompt customized by role (`STUDENT`, `TEACHER`, or `ADMIN`)
- Defines tools for each role to fetch real data from Prisma instead of hallucinating
- Supports student queries for enrollments, attendance, grades, and fees
- Supports teacher queries for courses, enrollments, attendance, and grades
- Supports admin queries for students, teachers, courses, overdue fees, and student summaries

The chatbot flow is:
1. User sends a message to `/api/chatbot`
2. Backend builds messages and calls GROQ with tools
3. If the model requests a tool, the backend executes it against Prisma
4. Backend returns the final assistant reply

---

## Database Schema

The Prisma schema defines the following models:

- `User` with roles: `ADMIN`, `TEACHER`, `STUDENT`
- `Student`, `Teacher`, `Course`, `Enrollment`, `Attendance`, `Grade`, `Fee`
- Role-based relations between users, students, teachers, courses, and enrollments
- Enums for `AttendanceStatus`, `ExamType`, and `FeeStatus`

---

## Notes

- The frontend already includes a separate `frontend/README.md` generated by the Vite template.
- If you add seed data, use Prisma seed commands or create a `prisma/seed.js` file.
- For production deployment, set `NODE_ENV=production`, use HTTPS, and ensure `CLIENT_URL` and CORS settings are configured correctly.

---

## License

This project is licensed under the MIT License. See `LICENSE` for details.
