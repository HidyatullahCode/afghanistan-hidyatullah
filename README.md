# Afghanistan Tours

New multilingual React + Express website starter, using the reference website for broad design and information-architecture inspiration.

Included: responsive React/Vite frontend; English, Pashto and Dari language switcher with RTL layout; Home, Tours, Destinations, About and Contact pages; Express API for booking enquiries and contact messages; PostgreSQL models using Prisma; protected admin sign-in and booking dashboard; optional SMTP email notifications.

## Local setup
Install Node.js LTS and PostgreSQL. Run npm install at the root and in client/ and server/. Copy server/.env.example to server/.env and configure database credentials and secrets. Run npx prisma generate and npx prisma db push from server/, then run npm run dev from the root.

## Deployment
Deploy client/ to Vercel and server/ to a Node.js host such as Render. Set VITE_API_URL on the frontend and CLIENT_ORIGIN and DATABASE_URL on the backend. Configure JWT_SECRET, ADMIN_PASSWORD_HASH and SMTP settings. Never commit secrets.

## Payments
Payment checkout is deliberately disabled until the business owner selects a payment provider compatible with their country, business status and settlement bank. Do not collect card details directly.

Before launch, replace sample prices and tour content with verified business information and licensed images. Confirm phone/WhatsApp, tour availability, cancellation/refund terms, privacy policy and travel information. The reference site's contact details and claims are not copied. An authorized adult business owner should configure any merchant or financial accounts.