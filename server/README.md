# LaundryFlow API

Use Node.js 22.12+ and run these commands from the repository root.

1. Install dependencies with `npm ci --prefix server`.
2. If `server/.env` is missing, copy `server/.env.example` to `server/.env`.
3. In the LaundryFlow project, open **Connect** and copy the [Supabase Session pooler URI](https://supabase.com/docs/guides/database/connecting-to-postgres) into `DATABASE_URL`. Replace the password placeholder with the URL-encoded database password. Keep credentials in the server environment only.
4. Run `npm --prefix server run db:check`. It checks read access to the orders table and payment summary view without fetching records.
5. Run `npm --prefix server run dev` for watch mode or `npm --prefix server start` for normal startup. Restart after editing the environment file.

The default API port is 5000 and the default frontend origin is `http://localhost:5173`.

The Supabase pooler uses `verify-full` with the bundled [Supabase public root certificate](https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt). Include `prod-ca-2021.crt` when deploying the server. An explicit `sslrootcert` in the connection URI overrides this default.

- `GET /api/health` checks the Express process.
- `GET /api/health/db` returns 200 when the database check succeeds or 503 if setup is missing or unavailable.
- `GET /api/orders` and `POST /api/orders` still use demo data. They do not read or save real orders.

Run `npm --prefix server test` for API tests without a database connection.
