# pro0039 Backend (Node.js/Express + PostgreSQL)

## Setup
1. `cp .env.example .env` and fill values (JWT_SECRET, DB credentials).
2. Create DB: `createdb pro0039` (or set DATABASE_URL).
3. Run migration: `npm run migrate`.
4. Install deps: `npm install`.
5. Start: `npm run dev` (default port 4000).

## Endpoints
- `POST /api/auth/register` { name, email, password, role: citizen|officer|analyst }
- `POST /api/auth/login` { email, password } -> { token }
- `GET /api/reports?event_type=&status=&limit=` (public)
- `POST /api/reports` (Citizen/Officer, multipart/form-data: media optional)
- `PATCH /api/reports/:id/status` (Officer)
- `GET /api/admin/metrics` (Analyst) — placeholder analytics

Uploads available at `/uploads/<filename>`.
