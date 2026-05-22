# Motel Finder - Homestay Booking Platform

A full-stack homestay and motel booking platform built with **React + Vite**, **Express.js**, and **PostgreSQL/Supabase**. The app supports guest booking flows, host room management, admin management, JWT authentication, role-based access control, and a modern responsive UI.

## Features

- **Guest experience**
  - Browse available rooms and homestays
  - View room details and gallery images
  - Select dates and guest count
  - Create bookings through the checkout flow

- **Host dashboard**
  - Manage listed rooms
  - Upload and manage room gallery images
  - Select primary room images
  - Review room and booking data

- **Admin dashboard**
  - Manage users, roles, rooms, and bookings
  - Reset user passwords
  - Review platform-wide data

- **Security**
  - JWT authentication
  - Role-based route protection
  - CORS origin allowlist
  - HTTP security headers
  - API rate limiting
  - Environment-based configuration

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router, Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL / Supabase |
| Auth | JWT, bcryptjs |
| Styling | Vanilla CSS |

## Project Structure

```text
motel-finder/
├── backend/
│   ├── server.js
│   ├── src/
│   │   ├── app.js
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
└── supabase/
    ├── schema.sql
    ├── seed.sql
    └── db_update_progress.sql
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js 18+
- npm
- A PostgreSQL database or Supabase project

## Database Setup

1. Open your Supabase project dashboard.
2. Go to **SQL Editor**.
3. Run the database schema:

```text
supabase/schema.sql
```

4. Optional for local development only: run the seed file:

```text
supabase/seed.sql
```

> [!WARNING]
> Seed/demo accounts are for development only. Change or remove them before deploying.

## Environment Variables

### Backend

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@host:5432/database
JWT_SECRET=replace_with_a_64_character_random_hex_secret
JWT_EXPIRES_IN=7d
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
NODE_ENV=development
```

Generate a strong JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Frontend

Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Installation & Running Locally

### 1. Install backend dependencies

```bash
cd backend
npm install
```

### 2. Start backend server

```bash
npm run dev
```

The API runs on:

```text
http://localhost:5000
```

### 3. Install frontend dependencies

Open a second terminal:

```bash
cd frontend
npm install
```

### 4. Start frontend dev server

```bash
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

## Available Scripts

### Backend

| Command | Description |
| --- | --- |
| `npm start` | Start the Express server |
| `npm run dev` | Start the server with nodemon |
| `npm run seed` | Run the database seed script |

### Frontend

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Build production frontend assets |
| `npm run preview` | Preview the production build |

## Security Notes Before Pushing to GitHub

This repository is prepared to be pushed publicly, but always verify:

- Do not commit `.env` files.
- Do not commit real database URLs, passwords, tokens, or API keys.
- Rotate any credentials that were previously exposed.
- Keep only `.env.example` files in Git.
- Review seed/demo accounts before production deployment.
- Configure `ALLOWED_ORIGINS` with your real frontend domain in production.

Run this quick check before pushing:

```bash
# Windows PowerShell
Select-String -Path **/* -Pattern "supabase.com|DATABASE_URL=postgresql://postgres|password@|JWT_SECRET=" -CaseSensitive:$false
```

## Deployment Checklist

- Set `NODE_ENV=production` on the backend.
- Use a strong `JWT_SECRET`.
- Configure production `DATABASE_URL` in your hosting provider dashboard.
- Configure production `VITE_API_BASE_URL` for the frontend.
- Configure `ALLOWED_ORIGINS` to your frontend domain only.
- Enable HTTPS on both frontend and backend.
- Remove or change demo users before going live.

## License

This project is for educational and portfolio use. Update this section with your preferred license before publishing.
