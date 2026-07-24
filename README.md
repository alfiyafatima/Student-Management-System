# Student Management System

A production-deployed, full-stack academic management platform with role-based access control, real-time data management, and an AI-powered assistant that queries live database records.

**Live Demo →** [student-management-system-zeta.vercel.app](https://student-management-system-zeta.vercel.app)

---

## What it does

Three roles — Admin, Teacher, and Student — each with a scoped dashboard and a distinct set of capabilities:

| Role | Capabilities |
|---|---|
| **Admin** | Manage students, teachers, courses, enrollments, and fees. View overdue fee reports. |
| **Teacher** | View assigned courses. Mark attendance and enter grades per enrolled student. |
| **Student** | View enrolled courses, attendance percentage, grades, and fee status. |

An AI chatbot (powered by Groq's Llama 3.3 70B) is available to all roles — it uses function calling to query real database records rather than generating generic responses. A student asking *"What's my attendance?"* gets their actual attendance data, not a hallucinated answer.

---

## Engineering highlights

**Server-side RBAC with role-scoped queries**
Authorization isn't just middleware — Prisma queries themselves are scoped by role. `GET /api/courses` returns all courses for admins, only assigned courses for teachers, and only enrolled courses for students. A teacher can't access another teacher's course data even by guessing a course UUID.

**Enrollment as the central join table**
Attendance and grades hang off `enrollmentId` rather than duplicating `studentId + courseId` on every record. Cascade deletes on enrollment automatically clean up all related attendance and grade records — no orphaned data.

**JWT in httpOnly cookies, not localStorage**
localStorage is accessible to JavaScript and vulnerable to XSS. The JWT lives in an httpOnly cookie invisible to client-side code, with `secure: true` and `sameSite: none` in production for the cross-origin Render/Vercel deployment.

**Prisma singleton for connection pooling**
Neon uses a connection pooler. Without the singleton pattern, nodemon's hot-reload creates a new PrismaClient on every file change, exhausting the pool. One shared instance persists across the process lifecycle.

**Composite unique constraints at the DB level**
`@@unique([studentId, courseId, semester])` prevents duplicate enrollment. `@@unique([enrollmentId, date])` prevents duplicate attendance per day. Business rules enforced at the database layer, not just the application layer.

**Agentic chatbot with real tool execution**
The chatbot controller defines role-specific tool sets (e.g. `getMyGrades`, `getCourseAttendance`). When the LLM decides a tool is needed, the backend executes the actual Prisma query, sends the result back, and the model formulates a grounded response. No hallucination — the data comes from the database.

---

## Tech stack

**Frontend:** React 18, Vite, Redux Toolkit, React Router v6, Tailwind CSS v4, Axios

**Backend:** Node.js, Express, Prisma ORM, PostgreSQL (Neon), JWT, bcryptjs, Zod

**AI:** Groq API (Llama 3.3 70B Versatile) with OpenAI-compatible function calling

**Deployment:** Vercel (frontend) + Render (backend) + Neon (database)

---

## Database schema

```
User (id, name, email, passwordHash, role)
  ├── Student (rollNo, department, semester)
  │     ├── Enrollment ──── Course (code, semester, teacherId)
  │     │     ├── Attendance (date, status: PRESENT|ABSENT|LATE)
  │     │     └── Grade (examType, marks, maxMarks)
  │     └── Fee (amount, dueDate, status: PENDING|PAID|OVERDUE)
  └── Teacher (department, designation)
              └── Course[]
```

---

## Running locally

**Prerequisites:** Node.js 18+, a Neon (or any PostgreSQL) database

```bash
# Clone the repo
git clone https://github.com/alfiyafatima/student-management-system
cd student-management-system
```

**Backend:**
```bash
cd backend
cp .env.example .env   # fill in DATABASE_URL, DIRECT_URL, JWT_SECRET, GROQ_API_KEY
npm install
npx prisma migrate dev --name init
npm run dev            # runs on http://localhost:5000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev            # runs on http://localhost:5173
```

**Environment variables (backend `.env`):**

```
DATABASE_URL=          # Neon pooled connection string
DIRECT_URL=            # Neon unpooled connection string (for migrations)
JWT_SECRET=            # any long random string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GROQ_API_KEY=          # from console.groq.com (free)
NODE_ENV=development
PORT=5000
```

---

## API reference

```
POST   /api/auth/register        Register (ADMIN / TEACHER / STUDENT)
POST   /api/auth/login           Login → sets httpOnly JWT cookie
POST   /api/auth/logout          Clears cookie
GET    /api/auth/me              Current user profile

GET    /api/students             List students (ADMIN)
GET    /api/students/:id         Student detail (ADMIN or own)
PATCH  /api/students/:id         Update student (ADMIN)
DELETE /api/students/:id         Delete student (ADMIN)

GET    /api/teachers             List teachers (ADMIN)
GET    /api/courses              Scoped course list (role-aware)
POST   /api/courses              Create course (ADMIN)
PATCH  /api/courses/:id          Update / assign teacher (ADMIN)

POST   /api/enrollments          Enroll student in course (ADMIN)
GET    /api/enrollments/student/:id    Student's enrollments
GET    /api/enrollments/course/:id     Course roster (TEACHER / ADMIN)

POST   /api/attendance           Mark attendance (TEACHER — own courses only)
GET    /api/attendance/enrollment/:id  Attendance records

POST   /api/grades               Enter grade (TEACHER — own courses only)
GET    /api/grades/enrollment/:id      Grade records

POST   /api/fees                 Create fee record (ADMIN)
GET    /api/fees/overdue         Overdue fees list (ADMIN)
GET    /api/fees/all             All fees (ADMIN)
PATCH  /api/fees/:id/pay         Mark fee paid (ADMIN)
GET    /api/fees/student/:id     Student's fees (ADMIN or own)

POST   /api/chatbot              AI assistant — role-scoped tool execution
```

---

## Deployment notes

- Frontend on Vercel, backend on Render, database on Neon
- Set `CLIENT_URL` on Render to your exact Vercel URL (`https://yourapp.vercel.app`)
- The app uses cross-origin cookies (`sameSite: none`, `secure: true`) — users may need to allow third-party cookies in their browser for the deployed version
- Render build command: `npm ci && npx prisma generate && npx prisma migrate deploy`
- Render start command: `npm start`

---

## License

MIT