# Afghanistan Tours

A multilingual tourism website starter inspired by the broad layout and travel-business structure of the supplied reference website. It uses its own original project styling and sample content.

## Included
- Responsive React + Vite frontend
- English, Pashto and Dari language switcher with RTL direction for Pashto and Dari
- Home, Tours, Destinations, About and Contact pages
- Tour enquiry form and contact form
- Express API with PostgreSQL persistence through Prisma
- Protected admin login, booking list, booking status updates and customer message inbox
- Optional SMTP email notifications
- Vercel frontend and Render backend configuration

## Local setup
1. Install a current Node.js LTS release and have a PostgreSQL database ready.
2. Run \`npm install\` in the repository root, then in \`client/\` and \`server/\`.
3. Copy \`server/.env.example\` to \`server/.env\` and fill in the database URL, a long random JWT secret and admin password hash.
4. From \`server/\`, run \`npx prisma generate\`. The server start script applies the schema with \`prisma db push\`.
5. Run \`npm run dev\` from the repository root. The client uses port 5173 and the API uses port 5000.

To create an admin password hash, from the \`server/\` folder run:
\`\`\`bash
node --input-type=module -e "import bcrypt from 'bcryptjs'; console.log(await bcrypt.hash('REPLACE_WITH_YOUR_OWN_PASSWORD', 12));"
\`\`\`
Put the resulting hash in \`ADMIN_PASSWORD_HASH\`. Do not put your plain password in GitHub.

## Deployment
### Frontend on Vercel
- Import this GitHub repository.
- Set the project Root Directory to \`client\`.
- Use \`npm run build\` as the build command and \`dist\` as the output directory.
- Add \`VITE_API_URL\` with the public URL of the deployed API (no trailing slash).

### Backend on Render
- Create a Web Service from this repository and use \`render.yaml\`, or set Root Directory to \`server\`.
- Add the environment variables in \`server/.env.example\` in the Render dashboard.
- Set \`CLIENT_ORIGIN\` to the exact deployed Vercel site URL.
- Set \`DATABASE_URL\` to a PostgreSQL connection string.
- Set \`JWT_SECRET\` to a long, random secret and \`ADMIN_PASSWORD_HASH\` to the generated bcrypt hash.
- Configure SMTP variables if email notifications should be sent to \`hidyatullah602@gmail.com\`.

Never commit real credentials, API keys, database passwords or email passwords.

## Payments
The payment endpoint is intentionally disabled. A real payment provider must be selected and checked for merchant eligibility, supported country, currency, settlement and refund handling before integration. Do not collect or store card details in this application. Any merchant or financial account must be configured by an authorized adult business owner.

## Before public launch
Replace the example tour names, prices, descriptions and images with verified business content and properly licensed images. Confirm the business phone/WhatsApp number, business address if it should be public, travel arrangements, cancellation/refund terms, privacy policy and terms. Test all three languages, booking submissions, email delivery, dashboard access, mobile layout and backups. The reference website's contact details and business claims have not been copied.
