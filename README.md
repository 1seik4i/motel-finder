# Homestay Booking MVP

Full-stack booking platform starter with Express, Supabase PostgreSQL, JWT auth, role-based access, React Router and Vite.

## Structure

```text
backend/
  server.js
  src/config/db.js
  src/controllers/
  src/routes/
  src/middleware/
frontend/
  src/api/axiosClient.js
  src/components/
  src/pages/
supabase/
  schema.sql
  seed.sql
```

## Import Supabase Database

1. Open Supabase Dashboard.
2. Go to SQL Editor.
3. Run [schema.sql](D:/project/motel-finder/supabase/schema.sql).
4. Optional: run [seed.sql](D:/project/motel-finder/supabase/seed.sql) for demo accounts and demo rooms.

## Backend Env

Create `backend/.env`:

```env
PORT=5000
DATABASE_URL=postgresql://postgres.crbpjsztpbpordvukeeg:your_url_encoded_password@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

If your database password contains `@`, encode it as `%40` inside `DATABASE_URL`. Do not include square brackets around the password unless they are truly part of the password.
Do not commit your real connection string.

## Run Backend

```bash
cd backend
npm install
npm run seed
npm start
```

On success the terminal prints `Database connected`.

Seed accounts from `supabase/seed.sql`:

```text
admin@sanctuary.test / Admin123!
host@sanctuary.test / Password123!
guest@sanctuary.test / Password123!
```

## Run Frontend

```bash
cd frontend
npm install
npm run dev -- --port 5173
```

Open `http://127.0.0.1:5173`.
