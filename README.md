# Next Base

Next.js with Drizzle ORM and Neon serverless PostgreSQL.

## Database setup

1. Create a Neon project and copy its pooled PostgreSQL connection string.
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL` to that connection string.
3. Generate and apply the initial migration:

   ```bash
   pnpm db:generate
   pnpm db:migrate
   ```

`src/db/schema.ts` contains a small `users` starter table; adapt it to your app's data model. Generated SQL migrations are saved in `drizzle/` and should be committed.

### Database commands

- `pnpm db:generate` generates SQL migrations from schema changes.
- `pnpm db:migrate` applies generated migrations to the configured database.
- `pnpm db:push` pushes the schema directly without generating migrations (useful for local prototyping).
- `pnpm db:studio` opens Drizzle Studio.

`DATABASE_URL` is required by the database client and Drizzle Kit commands that connect to Neon. Keep credentials in `.env.local` and do not commit them.

## Run the app

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).
