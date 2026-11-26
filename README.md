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
- Route groups keep sign-in at `/` under `(auth)` and the dashboard at `/dashboard` under `(protected)`.
- The Next.js proxy redirects unauthenticated requests to `/dashboard` toward `/`; the protected layout validates the session before rendering, and the auth layout redirects signed-in visitors to `/dashboard`. These redirects apply only to the auth and protected routes.

SMTP must be configured before email OTP can be sent. Better Auth will return an error if mail delivery fails; the sign-in form displays the error and allows the user to retry.

## Mobile authentication API

The Better Auth API is available at `{BETTER_AUTH_URL}/api/auth`. Mobile apps can use email OTP and opaque Bearer session tokens; no mobile-specific server or password flow is needed.

1. Request an OTP:

   ```http
   POST /api/auth/email-otp/send-verification-otp
   Content-Type: application/json

   {"email":"you@example.com","type":"sign-in"}
   ```

2. Verify it and create/sign in to the account:

   ```http
   POST /api/auth/sign-in/email-otp
   Content-Type: application/json

   {"email":"you@example.com","otp":"123456","name":"Your Name"}
   ```

   `name` is optional and is used when registering a new account. On success, the response includes user/session data and the `set-auth-token` response header. Save that token using the platform's secure storage (iOS Keychain / Android Keystore), not plain preferences or local storage.

3. Send the token with authenticated requests:

   ```http
   GET /api/auth/get-session
   Authorization: Bearer <session-token>
   ```

   The same `Authorization` header authenticates app API routes that call `auth.api.getSession({ headers: request.headers })`.

4. Sign out and revoke the current session:

   ```http
   POST /api/auth/sign-out
   Authorization: Bearer <session-token>
   ```

   Clear the locally stored token after sign-out. Treat tokens as credentials: use HTTPS and never log or expose them.

The API returns Better Auth's JSON error responses for invalid/expired codes and failed requests. Mobile clients should check the HTTP status and response body before treating a request as successful.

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
