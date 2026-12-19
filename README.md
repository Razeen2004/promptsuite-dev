# promptsuite-dev

PromptSuite marketing website, built with Next.js (App Router).

Pages: Home, About, Contact, Privacy Policy, Terms of Service.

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
