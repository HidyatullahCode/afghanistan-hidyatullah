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

### Frontend: Vercel
1. Import this GitHub repository into Vercel.
2. Set the project root to `client`.
3. Build command: `npm run build` and output directory: `dist`.
4. Add `VITE_API_URL` with the public Render API URL, without a trailing slash (for example, `https://your-api.onrender.com`).
5. Deploy. Ensure the Vercel production domain is included in the API's `CLIENT_ORIGIN` setting.

Cloudflare Pages can also host the frontend if preferred; use `client` as the project root and the same build/output settings.

### API: Render free web service (preview/testing)
1. Create a Web Service from this repository, using the `server` root directory.
2. Build command: `npm install && npx prisma generate`.
3. Start command: `npm start`.
4. Set `CLIENT_ORIGIN` to the exact Cloudflare Pages site URL.
5. Set `DATABASE_URL` to the Neon PostgreSQL connection string.
6. Set `JWT_SECRET` to a long random secret and `ADMIN_PASSWORD_HASH` to the bcrypt hash described above.
7. Add `RESEND_API_KEY` if using Resend for email alerts. Set `MAIL_FROM` to a sender address on a domain verified in Resend. Keep `CONTACT_EMAIL` set to the inbox that should receive enquiries. SMTP variables are an optional alternative.

Render free web services sleep after 15 minutes without traffic and may take about a minute to wake. Render's free Postgres database expires after 30 days, so do not use it for this project.

### Database: Neon free PostgreSQL
Create a PostgreSQL project on Neon and copy its connection string into Render as `DATABASE_URL`. Neon Free currently has a 1 GB storage limit per project and 100 compute-hours per month. It scales to zero when idle and has limited restore history. Check the current plan limits before launch.

### Email notifications
The API supports Resend over HTTPS (recommended for Render) and SMTP as a fallback. To enable Resend, create and verify a sending domain in Resend, create an API key, then set `RESEND_API_KEY` and `MAIL_FROM` in Render. Set `MAIL_FROM` to an address on the verified domain. `CONTACT_EMAIL` is the destination inbox. Do not commit API keys. If email is not configured or a provider is unavailable, booking and contact records remain stored in PostgreSQL; email alerts are not guaranteed.

## Payments
The payment endpoint is intentionally disabled. Do not collect or store card details in this application. Any merchant or financial account and payment-provider setup must be handled by the authorized business owner in line with provider requirements and local law.

## Before public business launch
- Move to hosting and database plans suitable for production, with backups and uptime support.
- Replace example tour names, prices, descriptions and images with verified business content and properly licensed images.
- Confirm business contact details, travel arrangements, cancellation/refund terms, privacy policy and terms.
- Test all three languages, booking submissions, dashboard access, mobile layout, security and database backups.
- Keep admin credentials private and use a unique strong password.
- The reference website's contact details and business claims have not been copied.
