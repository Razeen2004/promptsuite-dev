# promptsuite-dev

PromptSuite marketing website, built with Next.js (App Router).

Pages: Home, About, Contact, Privacy Policy, Terms of Service, plus the outreach dashboard at `/login`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

## Notes

- Contact form posts to `/api/contact`, which currently validates and logs enquiries. Connect it to email or a CRM in `app/api/contact/route.js`.
- Project screenshots live in `public/projects/`; project data is in `lib/projects.js`.

## Docker

```bash
docker compose up -d --build     # http://localhost:3000  (set PORT=8080 to change)
```

Or without Compose:

```bash
docker build -t promptsuite-web .
docker run -d -p 3000:3000 --name promptsuite-web promptsuite-web
```

The image uses Next.js `standalone` output (multi-stage, non-root user, healthcheck). On platforms such as Easypanel or Coolify, point the service at this repo and it will build from the `Dockerfile` (container port 3000).

## Outreach dashboard: deploy on Easypanel

1. **Database:** add a Postgres service in the project and copy its internal connection URL.
2. **App service:** build from this repo's `Dockerfile` (port 3000). Run **one instance only** (the sending worker lives inside the app).
3. **Environment** (see `.env.example`): `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `APP_SECRET`, `APP_URL` (the https address), `MAIL_ADDRESS`, `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`, `SYSTEM_FROM`.
4. **Resend:** verify a sending subdomain (for example `mail.yourdomain.com`), create an API key, and add a webhook to `{APP_URL}/api/webhooks/resend` with `email.delivered`, `email.bounced`, `email.complained`, `email.failed` and `email.received`. Receiving replies also needs the domain's inbound (MX) record from Resend.
5. **First use:** sign in, create a mailbox on the verified domain, import the leads CSV under Contacts, then create a campaign.

Without `RESEND_API_KEY` the app runs in dry-run mode: messages are recorded but nothing is sent.
Start at 10–20 emails a day on a new domain and raise it over a couple of weeks. Resend's policy expects permission-based email, so cold outreach can put the account at risk.
