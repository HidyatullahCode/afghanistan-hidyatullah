# Afghanistan Tours

A multilingual tourism website with a React/Vite frontend and an Express/PostgreSQL API.

## Included
- Responsive React + Vite frontend
- English, Pashto and Dari language switcher with RTL direction for Pashto and Dari
- Tours, destinations, about, contact and supporting information pages
- Tour enquiry form and contact form
- Express API with PostgreSQL persistence through Prisma
- Protected admin login, booking list, booking status updates and customer message inbox
- Optional email notification configuration

## Local setup
1. Install Node.js 20.11 or newer and have a PostgreSQL database ready.
2. Run `npm install` in the repository root, then in `client/` and `server/`.
3. Copy `server/.env.example` to `server/.env` and fill in the database URL, a long random JWT secret and admin password hash.
4. From `server/`, run `npx prisma generate`. The server start script applies the schema with `prisma db push`.
5. Run `npm run dev` from the repository root. The client uses port 5173 and the API uses port 5000.

To create an admin password hash, from the `server/` folder run:
```bash
node --input-type=module -e "import bcrypt from 'bcryptjs'; console.log(await bcrypt.hash('REPLACE_WITH_YOUR_OWN_PASSWORD', 12));"
```
Put the resulting hash in `ADMIN_PASSWORD_HASH`. Never put a plain password or secret in GitHub.

## Deployment

### Frontend: Vercel
1. Import this repository into Vercel and set the project root to `client`.
2. Set build command to `npm run build` and output directory to `dist`.
3. Add `VITE_API_URL` with the public Render API URL, without a trailing slash (for example, `https://your-api.onrender.com`). This is a public API base URL, not a secret.
4. Deploy or redeploy the frontend after setting the variable.

### API: Render
1. Create a Render Blueprint from this repository and allow it to use the root `render.yaml`, or create a Web Service manually with root directory `server`.
2. For a manual service, use build command `npm install && npx prisma generate` and start command `npm start`. The start command applies the Prisma schema to the connected database before starting the API.
3. Set `CLIENT_ORIGIN` to the exact production Vercel origin, for example `https://afghanistan-hidyatullah.vercel.app`. Do not add a trailing slash. If you use a different final custom domain, use that exact origin instead.
4. Set `DATABASE_URL` to the Neon PostgreSQL connection string. Keep the connection string private.
5. Set `JWT_SECRET` to a long, random secret and `ADMIN_PASSWORD_HASH` to a bcrypt hash of a unique admin password. Never use the plain password as the hash.
6. Optional email alerts: set `RESEND_API_KEY` and `MAIL_FROM` using a sender address on a domain verified with Resend. SMTP variables are an alternative. The API still saves enquiries when email alerts are not configured.
7. After Render deploys, open `https://YOUR-RENDER-SERVICE.onrender.com/api/health`. A healthy response is JSON containing `{"status":"ok"}`.

### Database: Neon PostgreSQL
Create a PostgreSQL project in Neon and use its pooled or direct connection string as appropriate for Prisma. Add the connection string only to Render's `DATABASE_URL` environment variable. Keep separate backups of booking and message data.

### Free-tier limitations
The free Render web service can sleep when idle and may take time to wake. Free hosting and database tiers have usage, availability and backup limitations, so treat them as preview/testing infrastructure rather than a guaranteed production service for a live travel business. Check the providers' current limits before launch.

## Backend API

The Express API is in `server/`. It provides:
- `GET /api/health` — checks API and PostgreSQL connectivity.
- `POST /api/bookings` — validates and stores tour enquiries.
- `POST /api/messages` — validates and stores contact messages (available for a future API-connected contact form).
- `POST /api/admin/login` — issues an eight-hour administrator token.
- Protected `GET /api/admin/bookings` and `GET /api/admin/messages` routes.
- Protected booking-status and message-read updates.

The current public contact form intentionally opens the visitor's email app; it does not submit to `/api/messages`. Tour booking enquiries use the API. This preserves the existing frontend email workflow.

Backend protections include exact-origin CORS, Helmet security headers, JSON size limits, input validation, endpoint rate limits, bcrypt password verification, signed and expiring administrator tokens, and database-aware health checks. Keep the admin password hash, JWT secret, database URL and email credentials in Render environment settings only.

## Security and launch checklist
- Use a unique strong admin password and a long random `JWT_SECRET`.
- Keep all secrets in provider environment settings, never in GitHub or frontend `VITE_*` variables.
- Restrict `CLIENT_ORIGIN` to the exact production frontend origin.
- Test booking submission, contact messages, admin login, status updates and message read/unread actions.
- Confirm business contact details, tour descriptions, prices, images, privacy policy and cancellation terms.
- Set up database backups and test restoring them.
- Online payments are intentionally disabled; do not collect or store card details in this application.
