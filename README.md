# Next Base

Next.js with Neon PostgreSQL, Drizzle ORM, Better Auth, and shadcn/ui.

## Setup

1. Copy `.env.example` to `.env.local`.
2. Set `DATABASE_URL` to your Neon pooled PostgreSQL connection string.
3. Set `BETTER_AUTH_SECRET` to a cryptographically random secret of at least 32 characters and `BETTER_AUTH_URL` to the app's origin.
4. Configure SMTP for email OTP delivery (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM`).
5. To enable social sign-in, set the Google and/or GitHub OAuth client ID and secret.
6. Generate and apply the database migration:

   ```bash
   pnpm db:generate
   pnpm db:migrate
   ```

The OAuth callback URLs are:

- Google: `http://localhost:3000/api/auth/callback/google`
- GitHub: `http://localhost:3000/api/auth/callback/github`

Use your production app origin in provider settings when deploying. OAuth buttons are hidden until both credentials for that provider are configured.

## Authentication

- Email OTP supports passwordless sign-in and registration. A user account is created after a new user's email code is verified.
- Google and GitHub sign-in use Better Auth OAuth.
- OTPs are six digits, expire after 10 minutes, are stored hashed, and are limited to five verification attempts. OTP requests are rate limited.
- `/dashboard` is protected and redirects unauthenticated visitors to the sign-in page.

SMTP must be configured before email OTP can be sent. Better Auth will return an error if mail delivery fails; the sign-in form displays the error and allows the user to retry.

## Database commands

- `pnpm db:generate` generates SQL migrations from `src/db/schema.ts`.
- `pnpm db:migrate` applies migrations to the configured Neon database.
- `pnpm db:push` pushes the schema directly (for local prototyping).
- `pnpm db:studio` opens Drizzle Studio.

## UI

shadcn/ui is configured in `components.json`; shared components live in `src/components/ui`. Add more components with:

```bash
pnpm dlx shadcn@latest add <component>
```

## Run locally

```bash
pnpm install
pnpm dev
```
