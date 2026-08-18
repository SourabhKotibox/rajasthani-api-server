# Rajasthani Cinema Association Backend (Express)

Local in-memory API — no database required.

## Run

```bash
cd backend
npm install
npm run dev
```

API base: **http://localhost:5001/api**

## Main endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/bootstrap` | Full app seed for frontend |
| POST | `/api/auth/login` | Login `{ email, password, role? }` |
| POST | `/api/auth/register` | Register talent |
| GET/POST/PUT/DELETE | `/api/profiles` | Talent profiles |
| GET/POST/PUT/DELETE | `/api/portfolio` | Portfolio entries |
| GET/POST/PUT/DELETE | `/api/casting` | Casting calls |
| GET/POST | `/api/applications` | Casting applications |
| GET/POST | `/api/inquiries` | Contact inquiries |
| GET/POST | `/api/plans` | Subscription plans |
| GET/POST | `/api/notifications` | Notifications |
| GET/POST | `/api/messages` | Messages |
| GET/PUT | `/api/branding` | Branding |
| GET/PUT | `/api/banners/homepage-hero` | Homepage banner |
| GET/PUT | `/api/settings` | Settings |

## Demo accounts

- Talent: `amara@example.com` / `password123`
- Admin: `admin@rajasthaniacinema.org` / `password123`
