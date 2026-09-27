# DaftarHQ

DaftarHQ is a coaching institute operations platform with an administrator dashboard and a public learning portal. It brings student records, attendance, fee tracking, schedules, and learning content into one web application.

## Contents

- [Project goals](#project-goals)
- [Users and workflows](#users-and-workflows)
- [Features](#features)
- [Architecture](#architecture)
- [Technology](#technology)
- [Requirements](#requirements)
- [Run locally](#run-locally)
- [Environment configuration](#environment-configuration)
- [Routes and API](#routes-and-api)
- [Build and checks](#build-and-checks)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Security and current limitations](#security-and-current-limitations)

## Project Goals

Coaching institutes coordinate student information, class schedules, attendance, monthly fees, payment history, and learning materials. These processes can be scattered across different tools or manual records. DaftarHQ is designed to bring the main workflows together:

- An admin workspace for day-to-day institute operations.
- A structured content manager for publishing course materials.
- A public portal where learners and prospective students can browse available classes and lessons.

This describes the project's intended problem and solution. The repository does not include customer research or usage studies.

## Users and Workflows

### Administrator or institute manager

1. Sign in to the admin area.
2. Configure institute details, fee structures, batches, payment information, and inquiry settings.
3. Add students with their contact information, class, subjects, admission date, and enrollment status.
4. Use the student directory to search and filter records, then open, edit, or remove a student.
5. Track monthly attendance and mark students present, absent, extra class, or holiday.
6. Review due and overdue fees, record payments, and generate payment documents.
7. Build learning content organized by class, course, unit, and video.
8. Review student, fee, and revenue summaries from the dashboard.

### Learner or prospective student

1. Open the public portal.
2. Browse a class, then select a course and unit.
3. Watch available YouTube lessons and open or download attached notes when provided.
4. Submit an inquiry through the Contact Us form.

The public portal currently does not require a learner account or restrict content based on enrollment.

## Features

### Admin dashboard

- Total and active student counts.
- Fee status summary and overdue count.
- Recent students and student search results.
- Revenue and pending-revenue breakdown by class.
- Fee alerts that link to relevant student profiles.

### Student management

- Create, view, edit, and delete student records.
- Search and class filtering.
- Contact, academic, enrollment, subject, and optional batch details.
- Student profile with attendance summary, fee summary, and payment history.

### Fee and payment management

- Fee status derived from admission date, subjects, and recorded payment months.
- Class and status filters.
- Manual payment entry with billing month, covered subjects, amount, date, method, and optional reference.
- Receipt and pending-month document generation.

### Attendance

- Month-based attendance grid for active students.
- Class selection and search.
- Present, absent, extra class, and holiday statuses.
- Clear a status or bulk-mark the filtered students as holiday.
- Future dates are disabled; Sundays receive a holiday presentation.

### Learning content

Content is organized as:

```text
Class
└── Course / subject
    └── Unit
        ├── Topic video
        └── One-shot video
```

Administrators can manage classes, courses, units, and video entries. Lessons use YouTube links and can optionally include Google Drive notes.

### Settings and public portal

- Admin display profile.
- Subject fee structures and batch schedules.
- Institute bank and UPI details, QR image, and receipt signature information.
- EmailJS settings for public inquiries.
- Public class and lesson browsing.
- Contact form and light/dark theme preference.
- Responsive admin navigation, with a sidebar on desktop and bottom navigation on mobile.

## Architecture

```text
Browser (React application)
        │ REST requests under /api
        ▼
Express API (TypeScript)
        │ Mongoose
        ▼
MongoDB
```

The frontend uses React hooks to load and mutate application data through the API. Express routes validate and process requests, Mongoose maps data to MongoDB, and API responses update the interface.

Main persisted resources include students, batches, subject fees, courses, lessons, and institute settings. Payments are stored in student records in the current student-payment workflow. Some preferences and configuration fallbacks, such as theme and the admin login flag, use browser `localStorage`.

## Technology

| Area | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, React Router, Tailwind CSS |
| UI and icons | Motion, Lucide |
| Documents | jsPDF and jsPDF AutoTable |
| Inquiry form | EmailJS |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB and Mongoose |
| Deployment files | Dockerfiles, Docker Compose, Render configuration |

## Requirements

- Node.js and npm.
- Docker Desktop (recommended for running MongoDB locally), or an accessible MongoDB instance.
- Two terminal sessions to run the frontend and backend.

## Run Locally

### 1. Start MongoDB

From the repository root:

```bash
docker compose up -d mongo
```

The Compose file starts MongoDB on port `27017` and persists data in the `mongo_data` volume. You can use another MongoDB instance by setting `MONGODB_URI` in the backend environment instead.

### 2. Configure and run the backend

Install dependencies:

```bash
cd backend
npm install
```

Create `backend/.env` with the local settings:

```dotenv
PORT=5000
MONGODB_URI=mongodb://localhost:27017/coachingpro
NODE_ENV=development
```

Then start the development API:

```bash
npm run dev
```

The API health endpoint should be available at `http://localhost:5000/api/health`.

### 3. Install and run the frontend

In a separate terminal, from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite. The frontend dev server proxies `/api` requests to `http://localhost:5000`, which is why the backend should use `PORT=5000` for this setup. If the default frontend port is occupied, Vite may select another available port.

The admin sign-in view is available at the hash route `/#/admin`, or through the **Admin Login** button on the public portal. Admin credentials are currently embedded in client code; this is not secure authentication and must be replaced before deployment with real server-side authentication. Do not put production secrets in the README or frontend source.

### Optional: frontend API URL

By default, the frontend uses relative `/api` URLs, which are proxied by Vite during development. To target a separately hosted API, set `VITE_API_URL` in the frontend environment, for example:

```dotenv
VITE_API_URL=https://your-api.example.com
```

Use the actual API origin for your environment. Do not include `/api` at the end unless your deployment specifically requires it; application requests already include the `/api/...` path.

## Routes and API

The application uses hash-based client routing. Main screens include:

| Route | Purpose |
| --- | --- |
| `/#/` | Public portal home |
| `/#/class/:className` | Browse courses for a class |
| `/#/course/:courseId` | Browse units in a course |
| `/#/course/:courseId/unit/:unitId` | Browse a unit's lessons |
| `/#/course/:courseId/unit/:unitId/lecture/:lectureId` | View a video lesson |
| `/#/admin` | Admin dashboard / sign-in |
| `/#/admin/students` | Student directory |
| `/#/admin/fees` | Fee tracking |
| `/#/admin/attendance` | Attendance management |
| `/#/admin/content` | Learning content manager |
| `/#/admin/settings` | Institute and application settings |

The backend exposes a health endpoint and REST resources under `/api`:

- `/api/health`
- `/api/students`
- `/api/batches`
- `/api/subject-fees`
- `/api/courses`
- `/api/lessons`
- `/api/settings`

## Build and Checks

Frontend production build and TypeScript check:

```bash
cd frontend
npm run build
npm run lint
```

Backend build and TypeScript check:

```bash
cd backend
npm run build
npm run lint
```

The root package also contains Vite scripts for a separate root-level app copy. For the DaftarHQ application, use the `frontend/` and `backend/` packages as shown above.

There is no comprehensive automated test suite configured at this time. The repository contains a few manual scripts, which can make API requests or inspect schemas; review their contents before running them because some write data.

## Project Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config/       # Database connection
│   │   ├── middleware/   # Error handling
│   │   ├── models/       # Mongoose models
│   │   ├── routes/       # REST API endpoints
│   │   └── index.ts      # Express app and server startup
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/   # Admin, student, and shared screens
│   │   ├── hooks/        # Data and application hooks
│   │   ├── utils/        # API, date, and receipt utilities
│   │   ├── App.tsx       # Routes and admin application shell
│   │   └── index.css     # Global styling and theme tokens
│   └── Dockerfile
├── docker-compose.yml    # MongoDB local service
├── render.yaml           # Render API service configuration
└── README.md
```

## Deployment

The repository includes Dockerfiles for frontend and backend, a Compose configuration for MongoDB, and a Render configuration for the API. The current Compose file enables MongoDB; frontend and backend service examples are commented out. The Render configuration defines the API service and expects `MONGODB_URI` to be supplied as an environment variable.

Before deployment, configure the frontend host, API origin, database connection, and allowed CORS origins for the target environment. Confirm that the deployed frontend can reach the API and that all required environment values are set. Repository configuration alone does not confirm that a live deployment is currently running.

## Security and Current Limitations

This project should be treated as a prototype until the following items are addressed:

- Admin credential checking and login state are client-side. The backend does not currently enforce authenticated access with middleware.
- CORS is configured to allow all origins; production should restrict this to approved frontend origins.
- Student and institute data can be sensitive. Add server-side authentication, authorization, input validation, and appropriate data protection before using real records.
- The public portal does not enforce learner identity or enrollment-based access to course content.
- There is no comprehensive automated test suite. Add tests for API access, fee calculations, attendance, and payment edge cases.
- Fee calculations should be verified for partial payments and students with multiple subjects.
- Some API failures may only be logged, without a clear error state in the interface.
- The README and deployment setup should be reviewed whenever the runtime ports or deployment target change.

## License

No license is specified in this repository. Add a license before distributing the project if one is required.
