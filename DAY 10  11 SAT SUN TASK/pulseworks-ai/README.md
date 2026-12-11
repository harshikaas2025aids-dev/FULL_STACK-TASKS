# PulseWorks AI — Full-Stack Team Collaboration Platform

PulseWorks AI is a full-stack MERN enterprise team collaboration and task management platform featuring Role-Based Access Control (Admin & Member), real-time Socket.IO chat and notifications, Cloudinary document uploads, and AI-powered task summarization & grounded document Q&A.

---

## Tech Stack

- **Frontend:** React 18, Vite, React Router DOM, Axios, Tailwind CSS, React Context API, React Hook Form, Zod, Recharts, Socket.IO Client, Lucide Icons
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT (HttpOnly cookies), bcryptjs, Socket.IO, Multer, Cloudinary, `pdf-parse`, Winston, Helmet, CORS, Express Rate Limit, Zod
- **AI Integration:** Google Gemini API or OpenAI API (configured server-side via `.env`)

---

## Project Structure

```text
pulseworks-ai/
  frontend/
    src/
      components/     # Shared badges, protected routes, reusable TaskForm
      context/        # AuthContext, SocketContext
      layouts/        # DashboardLayout (Top bar, Sidebar, responsive drawer)
      pages/          # All 14 application pages
      services/       # Axios API client & endpoint wrappers
      utils/          # Formatters and helpers
      App.jsx
      main.jsx
  backend/
    src/
      config/         # Env loader, MongoDB connection, Winston logger, Cloudinary
      controllers/    # Auth, Users, Tasks, Uploads, AI, Notifications, Chat, Analytics
      middleware/     # JWT protect, RBAC guards, Zod validator, Multer, rate limiters
      models/         # Workspace, User, Task, Notification, Message, Activity
      routes/         # Express route modules
      services/       # AI, Cloudinary, Activity, Notification services
      sockets/        # Authenticated Socket.IO server & presence tracking
      utils/          # JWT helpers, PDF extractor, Zod schemas
      app.js
      server.js
    tests/            # Automated end-to-end API integration tests
  README.md
  .gitignore
```

---

## Setup Instructions

### 1. Prerequisites
- **Node.js** v18+ (tested on Node v24)
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas URI)
- **Cloudinary Account** (for PNG/JPG/JPEG/PDF cloud uploads)
- **Gemini API Key** or **OpenAI API Key** (for AI Summary & Ask Your Documents)

### 2. Backend Configuration

```bash
cd pulseworks-ai/backend
npm install
cp .env.example .env
```

Edit `pulseworks-ai/backend/.env`:
- `MONGODB_URI`: Your MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/pulseworks_ai`)
- `JWT_SECRET`: Strong random secret (at least 32 characters)
- `CLIENT_URL`: Frontend origin (default `http://localhost:5173`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Your Cloudinary credentials
- `AI_PROVIDER`: `gemini` or `openai`
- `GEMINI_API_KEY` or `OPENAI_API_KEY`: Your AI provider API key

Start the backend:
```bash
npm run dev
```

### 3. Frontend Configuration

```bash
cd pulseworks-ai/frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` and `/socket.io` requests to `http://localhost:5000`.

---

## Pages Implemented

1. **Login (`/login`)** — Validated login form, HttpOnly JWT cookie session, error handling
2. **Registration (`/register`)** — Create a new workspace (becomes Admin) or join an existing workspace (becomes Member)
3. **Dashboard (`/dashboard`)** — KPI stats, All/To Do/Doing/Done filter tabs, task cards, live Activity Feed
4. **Task List (`/tasks`)** — Search, status/priority filtering, sorting by due date/priority, pagination
5. **Create Task (`/tasks/new`)** — Validated form with optional PNG/JPG/JPEG/PDF upload (max 5 MB)
6. **Edit Task (`/tasks/:id/edit`)** — Pre-populated task editing with RBAC enforcement
7. **Task Details (`/tasks/:id`)** — Metadata, attachments manager, AI Summary panel, Ask Your Documents panel
8. **Analytics (`/analytics`)** — Dynamic MongoDB aggregations with Recharts visualizations & overdue alerts
9. **User Management (`/users`)** — Admin-only role assignment, activate/deactivate accounts, user detail modal
10. **User Profile (`/profile`)** — Profile editing and personal assigned tasks overview
11. **Notifications (`/notifications`)** — Real-time Socket.IO alerts, mark read / mark all read
12. **Real-Time Chat (`/chat`)** — Workspace direct messaging with live online/offline status & typing indicators
13. **Settings (`/settings`)** — Personal notification preferences and Admin workspace governance toggles
14. **Admin Dashboard (`/admin`)** — Admin operational summary, active users, overdue oversight, audit log

---

## Backend API Documentation

### Authentication
- `POST /api/auth/register` — Register user & assign workspace role
- `POST /api/auth/login` — Authenticate user & set HttpOnly JWT cookie
- `POST /api/auth/logout` — Clear authentication cookie
- `GET /api/auth/me` — Retrieve authenticated user profile

### Users
- `GET /api/users` — List all workspace users with task stats (**Admin only**)
- `GET /api/users/members` — List active workspace colleagues for chat/assignment
- `GET /api/users/:id` — Get user profile & assigned tasks (**Admin or self**)
- `PATCH /api/users/:id` — Update profile (self) or role (**Admin only for role**)
- `PATCH /api/users/:id/status` — Activate/deactivate user (**Admin only**)

### Tasks & Assignments
- `POST /api/tasks` — Create task
- `GET /api/tasks` — List authorized tasks with search, filters, sorting, and pagination
- `GET /api/tasks/:id` — Get task details (authorized users only)
- `PUT /api/tasks/:id` — Update task
- `DELETE /api/tasks/:id` — Delete task (Admin or creator)
- `POST /api/tasks/:id/assign` — Assign task to workspace member (**Admin only**)

### Uploads & AI
- `POST /api/uploads` — Upload PNG/JPG/JPEG/PDF (max 5 MB) to Cloudinary & extract PDF text
- `DELETE /api/uploads/:taskId/:attachmentId` — Remove attachment
- `POST /api/ai/summarize` — Generate & persist task summary
- `POST /api/ai/ask-documents` — Answer questions strictly grounded in authorized task documents

### Real-Time, Notifications & Analytics
- `GET /api/notifications` — List user notifications & unread count
- `PATCH /api/notifications/:id/read` — Mark single notification read
- `PATCH /api/notifications/read-all` — Mark all notifications read
- `GET /api/chat/:conversationId/messages` — Load authorized private conversation history
- `POST /api/chat/:conversationId/messages` — Send real-time direct message
- `GET /api/analytics/dashboard` — Dynamic MongoDB task & member analytics
- `GET /api/activities` — Workspace activity feed

---

## Security Features

- `bcryptjs` password hashing (12 salt rounds), passwords excluded from queries by default
- JWT signed tokens stored in `HttpOnly`, `SameSite` cookies
- Backend RBAC (`requireRole('admin')`, ownership/assignment checks, anti-privilege-escalation checks)
- Socket.IO connection authentication & room authorization checks
- `helmet`, restricted `cors` origin with `credentials: true`, `express-rate-limit` on `/api`, `/api/auth`, and `/api/ai`
- Strict Zod schema validation on inputs and Multer MIME/extension/size checks
- Centralized Winston logging and error handling

---

## Running Tests

Ensure MongoDB is running locally (default `mongodb://127.0.0.1:27017`), then run:

```bash
cd pulseworks-ai/backend
npm test
```
