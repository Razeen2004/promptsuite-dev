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
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build   # http://localhost:3000 (PORT=8080 to change)
```

Or without Compose:

```bash
docker build -t promptsuite-web .
docker run -d -p 3000:3000 --name promptsuite-web promptsuite-web
```

The image uses Next.js `standalone` output (multi-stage, non-root user, healthcheck). On platforms such as Easypanel or Coolify, point the service at this repo and it will build from the `Dockerfile` (container port 3000).

## Outreach dashboard: deploy on Easypanel

1. **Compose service:** create one from this repo, branch `main`, file `docker-compose.yml`. It runs the app and Postgres together.
2. **Environment:** paste your variables (see `.env.example`), enable **Create .env file**, then deploy. `POSTGRES_PASSWORD` must be letters and numbers only.
3. **Domain:** point it at service `web`, port 3000, with HTTPS.
4. **Resend:** verify the sending domain and add a webhook to `{APP_URL}/api/webhooks/resend` with `email.delivered`, `email.bounced`, `email.complained`, `email.failed` and `email.received`.
5. **Admin login:** open the `web` service console and run `node scripts/seed.mjs`. It asks for the email and password; run it again to reset a password.
6. **First use:** sign in, create a mailbox, import the leads CSV under Contacts, then create a campaign.

Run one instance only (the sending worker lives inside the app). The database lives in the `pgdata` volume, so back it up and don't delete it.

Without `RESEND_API_KEY` the app runs in dry-run mode: messages are recorded but nothing is sent.
Start at 10–20 emails a day on a new domain and raise it over a couple of weeks. Resend's policy expects permission-based email, so cold outreach can put the account at risk.
