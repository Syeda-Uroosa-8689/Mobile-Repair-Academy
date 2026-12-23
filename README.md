# Mobile Repair Academy — Management System (MERN)

A complete, production-oriented MERN (MongoDB · Express · React · Node.js) web application for a mobile repairing training academy. It combines a premium public website, a student portal with manual QR/UPI payment verification, and a full administrator dashboard with course, registration, payment, class, gallery, contact and website-settings management.

> **Tagline:** Learn · Repair · Lead

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Features](#2-features)
3. [Technology Stack](#3-technology-stack)
4. [Folder Structure](#4-folder-structure)
5. [Installation](#5-installation)
6. [MongoDB Setup](#6-mongodb-setup)
7. [Environment Variables](#7-environment-variables)
8. [Running the Application](#8-running-the-application)
9. [Creating the First Admin Account Securely](#9-creating-the-first-admin-account-securely)
10. [Demo Seed Data](#10-demo-seed-data)
11. [How the QR / UPI Payment Flow Works](#11-how-the-qr--upi-payment-flow-works)
12. [How Class Scheduling Works](#12-how-class-scheduling-works)
13. [Using the Admin Dashboard](#13-using-the-admin-dashboard)
14. [Using the Student Portal](#14-using-the-student-portal)
15. [API Reference](#15-api-reference)
16. [How Authentication Works (Step by Step)](#16-how-authentication-works-step-by-step)
17. [AI / Groq Configuration](#17-ai--groq-configuration)
18. [Security Implementation](#18-security-implementation)
19. [Production Deployment Notes](#19-production-deployment-notes)
20. [Troubleshooting](#20-troubleshooting)

---

## 1. Introduction

**Mobile Repair Academy** is a specialist training institute website where:

- Visitors can browse courses, view upcoming classes, see the gallery, and send enquiries.
- Students can register for a course, pay through a UPI QR code, upload the transaction reference and screenshot, and track their enrollment.
- Administrators verify every payment manually, confirm seats, schedule online/offline classes (automatically switching between **UPCOMING → LIVE NOW → COMPLETED** in Indian Standard Time), and manage the entire site content.

Every dashboard statistic, course, class, payment, image and message is loaded from MongoDB — **nothing is hardcoded in the frontend**. Login is kept in secure HTTP-only cookies backed by sessions stored in MongoDB (see Section 16); `localStorage` is never used for authentication.

---

## 2. Features

### Public Website
- Modern dark navy / electric blue / orange design with glass-effect cards and Framer Motion animations.
- **Home:** animated hero, academy intro, animated statistics (live from MongoDB), featured courses, upcoming classes, "Why Choose Us", student testimonials, gallery preview and contact section.
- **About:** introduction, mission, vision, training methodology, facilities.
- **Courses:** all courses from the database with image, duration, fees, syllabus, availability status and Register button.
- **Course Detail:** full syllabus, outcomes, tools covered, fee, duration, upcoming classes for that course.
- **Class Schedule:** upcoming online/offline classes with LIVE NOW badge and one-click join (link revealed only while live).
- **Gallery:** admin-uploaded images with category filter and lightbox.
- **Contact:** validated contact form stored in MongoDB, academy details and social links.
- Fully responsive for mobile, tablet and desktop.

### Student Portal
- Registration with Full Name, Email, Phone, Password, Confirm Password and Selected Course.
- Secure login with email + password (server-side session in an HTTP-only cookie), password change and profile editing.
- Dashboard with real statistics, My Courses, payment status, upcoming/live classes and class history.
- Registration & payment details, with a dedicated payment page per registration.
- QR payment submission (transaction ID / UTR, amount, payment date, screenshot upload).
- In-app notification bell + notifications page (registration, payment approved/rejected, class scheduled/rescheduled/cancelled).

### Admin Dashboard
- Separate secure admin login with its own cookie and session — a student login can never open admin pages.
- Sidebar navigation: **Dashboard, Students, Courses, Registrations, Payments, Classes, QR & UPI, Gallery, Messages, Website Settings, Admin Profile, Logout**.
- Dashboard with Recharts charts (registrations & revenue trends, payment status pie, course popularity), 8 live statistic cards, recent registrations, recent payments, upcoming classes and notifications.
- Full CRUD for courses, classes and gallery; search/filter/pagination for students, registrations, payments and messages.
- Manual payment verification: view screenshot and UTR, **Approve** or **Reject with reason**.
- Registration workflow: Confirm (only allowed when payment is approved), Reject, Cancel.
- Class management: create/edit/delete, **reschedule**, **cancel** (with reason), online/offline mode, filters by course, mode, status, date range and text search; completed classes remain in history.
- QR management: upload/change the academy UPI QR image, update UPI ID and payment instructions.
- Website settings: academy name, tagline, logo, hero title/subtitle, about, mission, vision, phone, email, address and social links — all reflected on the public site immediately.
- Admin profile: update name/email and change password.

### Notifications
- Stored in MongoDB, delivered in-app via a header bell with unread counter (both portals) and a dedicated notifications page for students.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 6, Tailwind CSS 3, Framer Motion, React Router DOM 6, Axios, Lucide React, Recharts, React Hot Toast |
| Backend | Node.js (≥18), Express 4, Mongoose 8, `bcryptjs`, server-side sessions in MongoDB with HTTP-only cookies (Node's built-in `crypto`), Multer 2, Express Validator, Helmet, CORS, express-rate-limit, Morgan, QRCode |
| Database | MongoDB 6/7/8 (local or MongoDB Atlas) |

---

## 4. Folder Structure

```
mobile-repair-academy/
├── backend/
│   ├── config/            # env.js, db.js
│   ├── controllers/       # auth, student, course, registration, payment, class, dashboard, gallery, notification, contact, settings
│   ├── middleware/        # auth (cookie sessions + role checks), upload (Multer), validate, error, rateLimit
│   ├── models/            # User, Admin, Session, Course, Registration, Payment, Class, Gallery, Notification, ContactMessage, WebsiteSettings
│   ├── routes/            # authRoutes, adminRoutes, studentRoutes, courseRoutes, registrationRoutes, paymentRoutes, classRoutes, galleryRoutes, notificationRoutes, contactRoutes, settingsRoutes
│   ├── scripts/           # seed.js (demo data), createAdmin.js (secure first admin)
│   ├── uploads/           # runtime uploaded files (QR code, screenshots, course/gallery images)
│   ├── utils/             # sessions.js (login cookies), time.js (IST), notify.js, files.js, ApiError, asyncHandler …
│   ├── app.js             # Express app (helmet, cors, rate limit, routes, error handler)
│   ├── server.js          # starts DB + HTTP server
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/images/     # local hero, about and course/gallery images
│   ├── src/
│   │   ├── admin/         # AdminLogin, Dashboard, StudentsAdmin, CoursesAdmin, RegistrationsAdmin, PaymentsAdmin, ClassesAdmin, QrAdmin, GalleryAdmin, ContactsAdmin, SettingsAdmin, AdminProfile
│   │   ├── components/    # shared UI (CourseCard, ClassCard, Modal, NotificationBell, ProtectedRoute, Spinner, StatCounter, …)
│   │   ├── context/       # AuthContext, SettingsContext
│   │   ├── layouts/       # PublicLayout, StudentLayout, AdminLayout, Footer
│   │   ├── pages/         # Home, About, Courses, CourseDetail, Schedule, Gallery, Contact, Login, Register, AuthShell
│   │   ├── services/      # api.js (Axios instances, withCredentials cookies)
│   │   ├── student/       # Overview, MyCourses, Classes, PaymentPage, Notifications, Profile
│   │   ├── utils/         # helpers.js (INR/date/time formatting, status badges)
│   │   ├── App.jsx        # all routes
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── vite.config.js     # dev proxy /api and /uploads → http://localhost:5000
│   └── package.json
├── .gitignore
└── README.md
```

---

## 5. Installation

### Prerequisites
- **Node.js 18 or newer** (20+ recommended) and npm
- **MongoDB 6/7/8** running locally, or a free **MongoDB Atlas** cluster
- Git (optional)

### Step 1 — Install backend dependencies

```bash
cd mobile-repair-academy/backend
npm install
```

### Step 2 — Install frontend dependencies

```bash
cd ../frontend
npm install
```

---

## 6. MongoDB Setup

### Option A — Local MongoDB (recommended for development)

1. Install MongoDB Community Server: <https://www.mongodb.com/try/download/community>
2. Start it:
   - **Windows:** it usually runs as a service automatically.
   - **macOS (Homebrew):** `brew services start mongodb-community`
   - **Linux:** `sudo systemctl start mongod`
3. The default local connection string is:

```
mongodb://127.0.0.1:27017/mobile_repair_academy
```

MongoDB creates the `mobile_repair_academy` database automatically on first write.

### Option B — MongoDB Atlas (cloud)

1. Create a free cluster at <https://www.mongodb.com/atlas>.
2. Create a database user (username + password).
3. Under **Network Access**, allow your server IP (for local development you may allow `0.0.0.0/0` temporarily).
4. Copy the connection string and add the database name:

```
mongodb+srv://<username>:<password>@<cluster>.mongodb.net/mobile_repair_academy?retryWrites=true&w=majority
```

Put it in `backend/.env` as `MONGO_URI`. Never commit this file.

---

## 7. Environment Variables

### Backend — `backend/.env`

Copy the example file and edit it:

```bash
cd backend
cp .env.example .env        # Windows: copy .env.example .env
```

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173

MONGO_URI=mongodb://127.0.0.1:27017/mobile_repair_academy

SESSION_SECRET=replace-with-a-long-random-session-secret-at-least-32-chars
SESSION_MAX_AGE_DAYS=7

ADMIN_NAME=Academy Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeThisAdminPassword123

# Optional AI — no AI feature is enabled by default
# GROQ_API_KEY=
# GROQ_MODEL=llama-3.3-70b-versatile
```

Generate a strong session secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`SESSION_SECRET` must be at least 32 characters and is **required** when `NODE_ENV=production` (the server refuses to start without it).

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | `development` or `production` |
| `PORT` | Backend port (default `5000`) |
| `CLIENT_URL` | Frontend origin allowed by CORS, no trailing slash (comma-separate several) |
| `MONGO_URI` | MongoDB connection string |
| `SESSION_SECRET` | Mixed into the stored hash of every login session; changing it signs everyone out |
| `SESSION_MAX_AGE_DAYS` | How many days a login lasts (default `7`) |
| `GROQ_API_KEY`, `GROQ_MODEL` | Only needed if you add an AI feature — see Section 17 |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used only by `npm run seed:admin` (and as demo defaults by `npm run seed`) |

### Frontend — `frontend/.env`

Copy the example file:

```bash
cd frontend
cp .env.example .env
```

```env
# Leave empty in development to use the Vite proxy to http://localhost:5000
# In production set the full API base URL, e.g. https://api.example.com/api
VITE_API_URL=
```

---

## 8. Running the Application

Open **two terminals**.

**Terminal 1 — Backend (API on port 5000):**

```bash
cd mobile-repair-academy/backend
npm run dev          # nodemon, auto-restarts on changes
# or: npm start
```

Expected output:

```
MongoDB connected
Mobile Repair Academy API listening on http://localhost:5000
```

Verify: open <http://localhost:5000/api/health> → `{"success":true,"database":"connected",...}`

**Terminal 2 — Frontend (Vite on port 5173):**

```bash
cd mobile-repair-academy/frontend
npm run dev
```

Open **<http://localhost:5173>**.

| URL | Purpose |
| --- | --- |
| `http://localhost:5173/` | Public website |
| `http://localhost:5173/login` | Student login |
| `http://localhost:5173/register` | Student registration |
| `http://localhost:5173/admin/login` | Admin login |

---

## 9. Creating the First Admin Account Securely

Admin accounts are **never** hardcoded in the frontend. Choose **one** of these approaches:

### Recommended — create only the admin (production-safe)

```bash
cd backend
ADMIN_NAME="Academy Owner" ADMIN_EMAIL="owner@yourdomain.com" ADMIN_PASSWORD="YourStrongPass123" npm run seed:admin
```

(Windows PowerShell: `$env:ADMIN_EMAIL="owner@yourdomain.com"; $env:ADMIN_PASSWORD="YourStrongPass123"; npm run seed:admin`)

The password is hashed with bcrypt before saving. The script refuses weak passwords (must be 8+ characters with a letter and a number) and never overwrites an existing admin.

You can also put these values in `backend/.env` and simply run `npm run seed:admin`.

### Or — run the demo seed (development only)

`npm run seed` creates the demo admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD` if set, otherwise falls back to demo credentials which it prints to the console. **Change the password immediately from Admin → Admin Profile** and never use demo credentials in production.

Sign in at **<http://localhost:5173/admin/login>**, then go to **Admin Profile** to change your email/password at any time.

---

## 10. Demo Seed Data

For exploring the system quickly:

```bash
cd backend
npm run seed
```

The seed is **idempotent** (safe to run more than once; it uses upserts). It creates:

- 1 admin, 1 demo student, 5 courses, 6 upcoming/live/past classes, 6 gallery images, sample registrations, payments (approved, pending, rejected), notifications and contact messages.
- A demo academy UPI QR image at `backend/uploads/demo-upi-qr.png` (generated with the `qrcode` package) and default website settings.

Demo accounts (development only):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@mobilerepairacademy.in` | `Admin@12345` |
| Student | `student@mobilerepairacademy.in` | `Student@123` |

> ⚠️ These passwords are printed by the seed script and exist only to demonstrate the app. Before going live: change the admin password, deactivate/delete demo users, and replace the demo QR code and content. To start with a clean database for production, skip `npm run seed` and only run `npm run seed:admin`.

---

## 11. How the QR / UPI Payment Flow Works

The system uses **manual, admin-verified UPI payments** — no payment gateway keys required.

1. **Student selects a course** (Courses page → Register) and fills in the registration form.
2. After registering, the student is taken to the **Payment page** (`/student/payment/:registrationId`) which shows:
   - Course Name and Course Fees
   - Academy UPI **QR code** (uploaded by admin in **QR & UPI**)
   - **UPI ID** and payment instructions
3. Student scans the QR with any UPI app (GPay, PhonePe, Paytm, bank app) and pays the fee.
4. Student submits: **Transaction ID / UTR**, **Amount Paid**, **Payment Date** and a **payment screenshot** (JPG/PNG/WEBP, max 5 MB).
5. Payment status becomes **Pending** (registration remains **Pending**). The admin receives a notification.
6. Admin opens **Payments**, views the screenshot and UTR, and:
   - **Approve** → payment becomes Approved, registration becomes **Confirmed**, the student is enrolled in the course and gets a notification.
   - **Reject** (with a reason) → payment becomes Rejected; the student is notified and can submit a correct transaction reference.
7. A student can retry and submit a new reference after a rejection.

**Security rules enforced on the server:**

- Uploading a screenshot **never** confirms a payment automatically — only an explicit admin approval does.
- **Duplicate transaction IDs (UTR numbers) are rejected** (unique index in MongoDB), preventing the same payment being claimed twice.
- Only one active pending/approved payment per registration is accepted.
- Students can only view/submit payments for **their own** registrations.

**Admin: changing the QR code** — go to **Admin → QR & UPI**: upload a new QR image, edit the UPI ID and payment instructions, and save. Students see the new details immediately.

---

## 12. How Class Scheduling Works

Go to **Admin → Classes → Add New Class** and fill in:

- Class Title, Course, Description, Date, Start Time, End Time
- **Class Mode:** `ONLINE` or `OFFLINE`
  - `ONLINE` → enter the meeting link (must start with `http://` or `https://`)
  - `OFFLINE` → enter the academy location / classroom address
- Instructor Name, optional class image

**Automatic status (calculated on the server in Asia/Kolkata time):**

| Status | When | Student sees |
| --- | --- | --- |
| `UPCOMING` | Before start time | Class card, "Join link opens when class starts" |
| `LIVE NOW` | Between start and end time | **Join Class** button (online link is revealed only now) / **View Location** (Google Maps) for offline |
| `COMPLETED` | After end time | Moves to **Class History** automatically (never deleted from MongoDB) |
| `CANCELLED` | Cancelled by admin | Shows cancellation reason and moves to history |

Other actions: **Edit**, **Reschedule** (updates date/time and notifies students), **Cancel** (requires a reason, notifies students), **Delete**. Filter classes by course, mode (online/offline), status, date range or search text. Only students with a **confirmed** registration for the class's course see it in their portal.

---

## 13. Using the Admin Dashboard

Sign in at `/admin/login`. Sections:

| Section | What you can do |
| --- | --- |
| **Dashboard** | Live statistics (students, courses, registrations, confirmed, pending/approved payments, revenue, upcoming classes), charts, recent activity |
| **Students** | Search/filter students, view full details (registrations & payments), activate/deactivate accounts |
| **Courses** | Add/edit/delete courses, upload course image, set duration, fee, level, availability and modules/syllabus |
| **Registrations** | Filter by status/payment/course, view details, Confirm (payment must be approved), Reject, Cancel |
| **Payments** | Filter/search by UTR, view screenshot, Approve or Reject with reason |
| **Classes** | Add/edit/delete/reschedule/cancel classes, filter by date/course/mode/status |
| **QR & UPI** | Upload/change the payment QR image, update UPI ID and payment instructions |
| **Gallery** | Upload multiple images with title/category, delete images |
| **Messages** | Read contact enquiries, update status (New/Read/Replied), delete |
| **Website Settings** | Edit academy name, tagline, logo, hero text, about/mission/vision, contact details and social links |
| **Admin Profile** | Update name/email and change password |

Courses with existing registrations or classes are protected from permanent deletion — mark them **unavailable** instead so history stays intact.

---

## 14. Using the Student Portal

After registering and logging in at `/login`, students can:

- See overall status (confirmed courses, payments under review, upcoming and live classes).
- Open **My Courses** for enrolled courses, registration status and payment history, and pay or re-submit a payment reference.
- Open **Classes** for upcoming/live sessions (with Join Class or View Location) and class history.
- View all notifications via the bell in the header.
- Update profile details and change password in **Profile**.

---

## 15. API Reference

Base URL: `http://localhost:5000/api`. Protected routes use the login cookie that the browser sends automatically (`mra_student_sid` for students, `mra_admin_sid` for admins). In `curl`, use `-b cookies.txt` after logging in with `-c cookies.txt`.

| Group | Base path | Highlights |
| --- | --- | --- |
| Auth | `/api/auth` | `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `PUT /student/password` (students); `POST /admin/login`, `POST /admin/logout`, `GET /admin/me`, `PUT /admin/password` (admins) |
| Admin | `/api/admin` | `GET /stats` (dashboard statistics, charts, recent activity) |
| Students (admin) | `/api/students` | List/search/filter, detail, `PATCH /:id/status` |
| Courses | `/api/courses` | Public list & detail; admin create/update/delete with image upload |
| Registrations | `/api/registrations` | Student create & list own; admin list/filter, status update (confirm/reject/cancel) |
| Payments | `/api/payments` | Student create (multipart screenshot), list own; admin list/detail, `PATCH /:id/approve`, `PATCH /:id/reject` |
| Classes | `/api/classes` | Public upcoming; student `GET /student/my`; admin `GET /admin/all`, create/update/delete, `PATCH /:id/reschedule`, `PATCH /:id/cancel` |
| Gallery | `/api/gallery` | Public list; admin multipart upload (up to 8 images), delete |
| Notifications | `/api/notifications` | Student: `GET /`, `PATCH /read-all`, `PATCH /:id/read`. Admin: `GET /admin/list`, `PATCH /admin/read-all`, `PATCH /admin/:id/read` |
| Contact | `/api/contact` | Public submit; admin list, status update, delete |
| Settings | `/api/settings` | Public settings & `/public-stats`; admin update, `POST /qr`, `POST /logo` |

Validation failures return HTTP `422` with field-level details; unauthenticated requests `401`; forbidden/role failures `403`; not found `404`; conflicts (e.g. duplicate UTR) `409`.

---

## 16. How Authentication Works (Step by Step)

Authentication is intentionally simple: **email + password**, hashed with bcrypt, and a **server-side session stored in MongoDB** that the browser receives as an **HTTP-only cookie**. There is no JWT and no external auth library.

### 1. Passwords are never stored in plain text
- `backend/models/User.js` and `backend/models/Admin.js` hash the password with `bcryptjs` (12 salt rounds) in a `pre('save')` hook.
- The password field has `select: false`, so normal queries never return it.
- Login compares the typed password with `account.comparePassword(password)`.

### 2. Login creates a session document
`backend/utils/sessions.js` → `startSession(res, role, accountId)`:
1. Generates a random token (48 bytes) with Node's built-in `crypto`.
2. Stores only a **hash** of that token in the `sessions` collection (the `Session` model), plus `role` (`student` or `admin`), the account id, and `expiresAt` (TTL index — MongoDB deletes expired sessions automatically).
3. Sends the raw token to the browser in an HTTP-only cookie:
   - `mra_student_sid` for students,
   - `mra_admin_sid` for admins.
   Cookie flags: `HttpOnly` (JavaScript cannot read it, so XSS cannot steal it), `SameSite=Lax` (blocks cross-site request forgery), `Secure` in production (HTTPS only), `Path=/`, and `Max-Age` from `SESSION_MAX_AGE_DAYS`.

Because students and admins use **different cookies and different session roles**, the two logins never mix — you can even be signed in as both in the same browser.

### 3. Every protected request is checked on the backend
`backend/middleware/auth.js`:
- `protect` reads both cookies, finds the matching non-expired session in MongoDB, loads the account, and attaches `req.user` (student) or `req.admin`.
- `requireStudent` returns `403` if the session is not a student session; `requireAdmin` returns `403` if it is not an admin session.
- `studentOnly = [protect, requireStudent]` and `adminOnly = [protect, requireAdmin]` are applied on every protected route. No cookie / expired session → `401`. Wrong role → `403`.

### 4. Frontend keeps no tokens
- `frontend/src/services/api.js` creates Axios clients with `withCredentials: true`. The browser attaches the cookies automatically.
- `frontend/src/context/AuthContext.jsx` asks `GET /api/auth/me` (student) and `GET /api/auth/admin/me` (admin) on page load, so a refresh stays logged in without storing anything in `localStorage`.
- `logoutStudent()` / `logoutAdmin()` call the logout endpoint, which deletes the session from MongoDB and clears the cookie. Clicking Logout in one portal does not sign you out of the other.

### 5. Admin route protection
- Backend: every `/api/admin`, `/api/students`, and admin action route uses `adminOnly`; the frontend never receives admin credentials or any secret.
- Frontend: `ProtectedRoute` redirects guests from `/admin/*` to `/admin/login` and from `/student/*` to `/login`. This is only for user experience — the real check is always on the server.

### 6. Session lifetime and invalidation
- Sessions expire after `SESSION_MAX_AGE_DAYS` (default 7) and are removed by MongoDB's TTL index.
- Changing a password signs out every other session for that account and keeps the current device signed in.
- Changing `SESSION_SECRET` in `.env` invalidates all existing sessions (everyone signs in again).
- To force everyone to sign in again, delete the documents in the `sessions` collection.

---

## 17. AI / Groq Configuration

This project **does not currently include any AI feature**, so no AI provider is called and the Groq SDK is **not installed**. Per the project requirements, if you add an AI feature later:

- Use **only the Groq API** through the official SDK: `npm install groq-sdk` (inside `backend/`).
- Put `GROQ_API_KEY=...` and `GROQ_MODEL=...` (for example `llama-3.3-70b-versatile`) in `backend/.env`, and read them on the server only (`backend/config/env.js`).
- Never use OpenAI, Gemini, Claude or any other AI provider, and never reference `GROQ_API_KEY` or `VITE_GROQ_*` in frontend code.
- Do not add AI features that the academy does not need.

The variables are listed commented-out in `backend/.env.example` so they are easy to enable when needed.

---

## 18. Security Implementation

- Passwords hashed with **bcrypt** (12 salt rounds); password fields are never returned by queries.
- Server-side sessions stored in MongoDB (`Session` model) with HTTP-only, SameSite=Lax cookies; students and admins have separate cookies and roles, enforced by `studentOnly` / `adminOnly` middleware on every protected route.
- Protected admin routes redirect to `/admin/login`; student routes to `/login`.
- Server-side input validation with **express-validator** on all write routes.
- **Secure uploads:** Multer with MIME-type allow-list (JPEG/PNG/WEBP only), size limits (5 MB), randomised filenames, no execution of uploaded files; uploads served statically only.
- **Rate limiting** on authentication and general API endpoints (express-rate-limit).
- **Helmet** security headers and **CORS** restricted to `CLIENT_URL` with `credentials: true` so cookies only travel to the allowed frontend.
- Duplicate payment transaction prevention through a unique MongoDB index on `transactionId`.
- No secrets in source: configuration through `.env` (git-ignored); `.env.example` contains placeholders only.
- Centralised error handling that never leaks stack traces or credentials in production.

---

## 19. Production Deployment Notes

1. Set `NODE_ENV=production`, a strong `SESSION_SECRET` (32+ characters), and a production `MONGO_URI` in the backend environment. The server refuses to start in production if `MONGO_URI` or `SESSION_SECRET` is missing or too short. In production the login cookies are `Secure`, so the API **must** be served over HTTPS.
2. Build the frontend: `cd frontend && npm run build` → static files in `frontend/dist`.
3. Serve `frontend/dist` from any static host (Nginx, Vercel, Netlify) and host the backend on a Node host (Render, Railway, VPS, etc.).
4. Set `VITE_API_URL=https://your-api-domain.com/api` at **build time** and set `CLIENT_URL` to your frontend origin. Cookies are sent cross-origin only when both the frontend and API are on HTTPS and `withCredentials` is enabled (already configured in `frontend/src/services/api.js`).
5. Ensure `backend/uploads` is on persistent storage (or a mounted volume) and backed up — it holds QR code, payment screenshots, course and gallery images.
6. Put the API behind HTTPS, back up MongoDB regularly, and create the admin with `npm run seed:admin`.

---

## 20. Troubleshooting

| Problem | Solution |
| --- | --- |
| `MongoDB connection error` | Ensure MongoDB is running and `MONGO_URI` is correct; for Atlas allow your IP |
| Port 5000 already in use | Change `PORT` in `backend/.env` and update the proxy target in `frontend/vite.config.js` |
| `Route not found` / API 404 from frontend | Make sure the backend is running on port 5000; check `VITE_API_URL` |
| Admin login says invalid credentials | Run `npm run seed:admin` with the intended email/password, or `npm run seed` for demo data; passwords are case-sensitive |
| Uploaded images not displaying | Check `backend/uploads` exists and is writable; visit `http://localhost:5000/uploads/<file>` |
| Classes not showing for a student | Classes appear only after the student's payment is approved and registration confirmed, for the class's course |
| `npm run seed:admin` refuses password | Use 8+ characters including at least one letter and one number |
| Login succeeds but you are returned to the login page | Make sure cookies are not blocked, the frontend and API use matching `localhost` / domain, `CLIENT_URL` matches the exact frontend origin, and in production both are served over HTTPS |
| Everyone is signed out after a server restart | Check `SESSION_SECRET` is the same value in `.env` on every restart / server instance |
| `Missing required environment variable: SESSION_SECRET` in production | Generate one with the `crypto.randomBytes` command in Section 7 and set it in `backend/.env` |

---

## License

This project is provided for educational and commercial use by its owner. Replace demo content, QR code and credentials before public launch.
