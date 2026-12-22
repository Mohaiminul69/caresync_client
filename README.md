# CareSync (Client)

CareSync is a telehealth booking platform for Bangladesh. Patients find BMDC-verified specialists, book in-person or video slots, pay through SSLCommerz (sandbox) and keep their prescriptions and receipts in one place. Doctors manage their slots, patient queue and earnings. Admins verify doctors and oversee the platform.

This repository is the Next.js front end. The API lives in [caresync_server](https://github.com/Mohaiminul69/caresync_server).

- **Live site:** https://caresyncclient.vercel.app
- **Live API:** https://caresyncserver.vercel.app

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@caresync.com | Admin@1234 |
| Doctor (operator) | nusrat.jahan@caresync.com | Doctor@1234 |
| Patient | patient@caresync.com | Patient@1234 |

Every seeded doctor signs in as `first.last@caresync.com` with `Doctor@1234`. Payments use the SSLCommerz **sandbox**, so no real money moves. Use the test cards or mobile banking OTPs shown on the sandbox page.

## Features

**Public site**
- Home page with search, departments, featured specialists and testimonials.
- Doctor search with department, fee range, city, sort and pagination. Doctor profiles with reviews and live slot availability.
- AI Health Assistant: describe symptoms to get the urgency, the right department and three real CareSync doctors with open slots. Emergencies are sent to 999. A medical disclaimer is shown throughout.
- About, Contact (form saves a support ticket, plus a hotline and a map), Privacy and Terms pages.
- Dark mode on every page.

**Auth**
- Email and password (min 6 characters, one uppercase, one lowercase) or Google sign-in, via Better Auth.
- Users register as a patient or a doctor. Admin can never be chosen at sign-up.
- Dashboard routes redirect to login when signed out.

**Patient dashboard** (`/dashboard/patient`)
- Appointments by status (Pending, Confirmed, Completed, Cancelled), cancellation of unpaid bookings, and payment of pending ones.
- Payment history, printable receipts and prescriptions (print or save as PDF).
- Saved Specialists: tap the heart on any doctor card.

**Doctor dashboard** (`/dashboard/operator`)
- Doctor application with licence documents. Shows verification status until approved.
- Slot manager: date, start and end time, fee and mode. Overlapping slots are refused.
- Patient queue: visit history, attendance, Pending → In-Progress → Completed, prescriptions and private notes.
- Analytics: revenue, monthly volume, average rating and growth.

**Admin dashboard** (`/dashboard/admin`)
- Global analytics, and doctor verification (approve, reject or suspend, with licence documents and a Top Rated badge).
- Users and roles (change a role, suspend an account), departments, transactions with CSV export, all bookings, and support tickets.

**Every role:** Profile Settings with name, phone, bio and a photo uploaded to ImgBB.

## Tech

Next.js 16 (App Router, React Compiler), TypeScript, Tailwind CSS v4, Better Auth, sonner, lucide-react, next-themes.

All `/api/*` requests are proxied to the API server (see `next.config.ts`). That keeps auth cookies on the same origin and avoids CORS.

## Local setup

1. Start the API first (see the server README). It runs on http://localhost:5000.
2. Install and configure:

   ```bash
   npm install
   cp .env.example .env.local   # API_URL=http://localhost:5000
   npm run dev
   ```

3. Open http://localhost:3000.

| Variable | Purpose |
| --- | --- |
| `API_URL` | Base URL of the API server. Read at build time, so redeploy after changing it. |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

## Deployment

Deployed on Vercel from `main`. Set `API_URL=https://caresyncserver.vercel.app` in the project's environment variables.
