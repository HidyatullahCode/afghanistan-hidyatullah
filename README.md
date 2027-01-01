# Afghanistan Tours

A multilingual tourism website starter with original styling and content placeholders.

## Included
- Responsive React + Vite frontend
- English, Pashto and Dari language switcher with RTL direction for Pashto and Dari
- Tours, destinations, about, contact and supporting information pages
- Tour enquiry form and contact form
- Express API with PostgreSQL persistence through Prisma
- Protected admin login, booking list, booking status updates and customer message inbox
- Optional email notification configuration

## Local setup
1. Install a current Node.js LTS release and have a PostgreSQL database ready.
2. Run `npm install` in the repository root, then in `client/` and `server/`.
3. Copy `server/.env.example` to `server/.env` and fill in the database URL, a long random JWT secret and admin password hash.
4. From `server/`, run `npx prisma generate`. The server start script applies the schema with `prisma db push`.
5. Run `npm run dev` from the repository root. The client uses port 5173 and the API uses port 5000.

To create an admin password hash, from the `server/` folder run:
```bash
node --input-type=module -e "import bcrypt from 'bcryptjs'; console.log(await bcrypt.hash('REPLACE_WITH_YOUR_OWN_PASSWORD', 12));"
```
Put the resulting hash in `ADMIN_PASSWORD_HASH`. Never put a plain password or secret in GitHub.

## Free-tier deployment for preview/testing

This stack can be used to create a $0 preview, but it is **not a reliable production setup for a live travel business**. Free services have usage limits, may sleep or pause, and may not provide backups or uptime guarantees. Keep a separate backup of booking data and do not promise customers uninterrupted availability.

### Frontend: Cloudflare Pages
1. Import this GitHub repository into Cloudflare Pages.
2. Set the project root/build directory to `client`.
3. Build command: `npm run build`.
4. Build output directory: `dist`.
5. Add `VITE_API_URL` with the public Render API URL, without a trailing slash.
6. Deploy. The `client/public/_redirects` file provides the SPA fallback for React Router.

### API: Render free web service (preview/testing)
1. Create a Web Service from this repository, using the `server` root directory.
2. Build command: `npm install && npx prisma generate`.
3. Start command: `npm start`.
4. Set `CLIENT_ORIGIN` to the exact Cloudflare Pages site URL.
5. Set `DATABASE_URL` to the Neon PostgreSQL connection string.
6. Set `JWT_SECRET` to a long random secret and `ADMIN_PASSWORD_HASH` to the bcrypt hash described above.
7. Add other variables from `server/.env.example` only when configured.

Render free web services sleep after 15 minutes without traffic and may take about a minute to wake. Render's free Postgres database expires after 30 days, so do not use it for this project.

### Database: Neon free PostgreSQL
Create a PostgreSQL project on Neon and copy its connection string into Render as `DATABASE_URL`. Neon Free currently has a 1 GB storage limit per project and 100 compute-hours per month. It scales to zero when idle and has limited restore history. Check the current plan limits before launch.

### Email
Email notification variables are optional. Render free services block outbound SMTP ports 25, 465 and 587, so SMTP notifications will not work from a Render free service. Booking and contact messages should still be stored in the database; use an email provider with a supported HTTPS API if email alerts are required.

## Payments
The payment endpoint is intentionally disabled. Do not collect or store card details in this application. Any merchant or financial account and payment-provider setup must be handled by the authorized business owner in line with provider requirements and local law.

## Before public business launch
- Move to hosting and database plans suitable for production, with backups and uptime support.
- Replace example tour names, prices, descriptions and images with verified business content and properly licensed images.
- Confirm business contact details, travel arrangements, cancellation/refund terms, privacy policy and terms.
- Test all three languages, booking submissions, dashboard access, mobile layout, security and database backups.
- Keep admin credentials private and use a unique strong password.
- The reference website's contact details and business claims have not been copied.
