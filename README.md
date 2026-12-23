# MEDNEXA Client

Next.js (App Router) frontend for **MEDNEXA**, a role-based telehealth and specialist care booking platform. Patients find verified doctors, book guaranteed slots, pay securely and use an AI triage assistant. Doctors manage schedules, queues, prescriptions and earnings. Admins verify doctors and audit the platform.

- **Live site:** https://mednexa-client.vercel.app
- **Client repository:** https://github.com/mdnayeemislam6466/mednexa-client
- **Server repository:** https://github.com/mdnayeemislam6466/mednexa-server
- **Live API:** https://mednexa-server.vercel.app

## Test credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@mednexa.com | MednexaAdmin@2026 |
| Doctor / Operator | doctor@mednexa.com | MednexaDoctor@2026 |
| Patient | patient@mednexa.com | MednexaPatient@2026 |

## Tech stack

Next.js 15, React 19, Tailwind CSS v4, Framer Motion, Lucide icons, Sonner toasts, jsPDF.

## Local setup

```bash
cd mednexa-client
npm install
cp .env.example .env.local   # point NEXT_PUBLIC_API_URL at the running server
npm run dev                  # http://localhost:3000
```

Start the server first (see the server README) and run `npm run seed` there so the site has doctors and slots.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express API, without `/api` |
| `NEXT_PUBLIC_IMGBB_KEY` | ImgBB key for avatar uploads |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Optional, enables Google login |

## Key features

- Animated hero with specialty/city search, featured verified doctors, department cards, 4-step "How it works", trust metrics and testimonial slider, all loaded from MongoDB.
- Doctor catalog with compound filters (department, fee range, city), sorting and server-side pagination. Doctor profile with live slots, reviews and booking.
- Booking flow: reserve slot, pay through Stripe Checkout (legacy SSLCommerz sandbox callbacks are also handled), `/payment/success|fail|cancel` result pages.
- Role-based auth with email/password and Google login. Sessions survive page refresh on private routes.
- **Patient dashboard:** appointments with status badges, cancel pending, pay now, prescriptions, reviews, payment history with PDF invoices, saved specialists.
- **Doctor dashboard:** analytics and earnings, slot management with overlap protection, patient queue, attendance, progress updates, digital prescriptions and notes.
- **Admin dashboard:** doctor verification (license review, approve/reject, badges, suspend), users and roles, appointments, transaction audit, departments, support tickets.
- AI Health Assistant with department recommendation, doctor suggestions, emergency warning and safety disclaimer.
- Dark and light theme (persisted), toast notifications only (no browser alerts), responsive layout, About and Contact pages with support tickets and map.

## Deployment (Vercel)

Import the client folder, set the three environment variables, deploy. Private routes restore the session from the saved token on load, so refreshing never logs the user out, and all routes are handled by Next.js so reloads do not return 404.
