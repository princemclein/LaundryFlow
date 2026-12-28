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

## Orders, payments and tracking

- `GET /api/orders` lists orders. `GET /api/orders/:number` includes services, payments and status history. These routes use the same local access checks as other management routes.
- `GET /api/payments` lists recorded transactions newest first. The Payments page filters the table by search, payment method and inclusive Manila dates. Summary cards cover all recorded payments and transactions. Outstanding balances count each non-cancelled order once, including orders with no payments.
- `POST /api/orders` takes `customerId`, `staffId`, and `items` with `serviceId`, `quantity`, displayed `price` and pricing `unit` (the database enum). Optional fields are `estimatedCompletion` (YYYY-MM-DD in Manila), `amountPaid` and `paymentMethod` (Cash or GCash). The server checks current rates and saves the order in one transaction.
- `POST /api/orders/:number/payments` takes `amount` and `method`. `PATCH /api/orders/:number/status` takes `status` and requires `confirmBalance: true` for release with money due. Both require `previousStatus` and `balance` from the latest order details.
- `GET /api/tracking/:number` returns progress, dates and amounts without names, contact details or transaction records. QR codes use the frontend origin. A localhost QR link works only on the development machine.
- Staff select the receiver at intake. Until sign-in is integrated, subsequent status history has no verified actor.

## Dashboards and reports

- `GET /api/dashboard` serves the admin overview. Use `view=staff` for intake, processing, hold and pickup counts, `view=attention` for the full follow-up list or `view=activity` for status and payment history.
- `GET /api/reports` accepts `range=today`, `week`, `month` (default) or `custom` with inclusive `start` and `end` in YYYY-MM-DD format. Periods follow Manila time. Weeks start Monday.
- Sales count payments by collection date. Order counts use intake date and current status. Completed means released. Balances and billed service totals exclude cancelled orders. Service amounts use the stored line subtotals, including unpaid charges.

## Staff, customers, services and shop settings

Run the frontend with `npm run dev` from the repository root. The frontend uses `http://localhost:5000` by default. Set `VITE_API_URL` to change the API origin. Keep `CLIENT_ORIGIN` in the server environment aligned with the frontend URL.

Management routes are for direct local development. Staff status is a record field only. There is no sign-in or access control by account yet. Keep the API off public networks and reverse proxies until admin authorization is in place.

- `GET /api/staff` lists staff. `POST /api/staff` and `PUT /api/staff/:id` accept `name` and `email`. Use `PATCH /api/staff/:id/status` with a boolean `isActive` to change status without deleting history.
- `GET /api/customers` includes order counts and payments received. `GET /api/customers/:id` adds the customer's order history. Receive Order uses `GET /api/customers?selection=true` for names, IDs and phone numbers only.
- `POST /api/customers` and `PUT /api/customers/:id` accept `name` and `phoneNumber`. Philippine mobile numbers are stored in local `09` format. Staff can save a customer independently of the order preview.
- `GET /api/services` lists all services. Receive Order uses `GET /api/services?available=true`. Fetch a single service with `GET /api/services/:id`.
- `POST /api/services` and `PUT /api/services/:id` accept `name`, `description`, `price`, `pricingUnit` (`Per kilogram`, `Per piece`, or `Per load`) and optional boolean `isAvailable`. Use `PATCH /api/services/:id/availability` with `isAvailable` to change availability alone.
- `GET /api/settings` returns the shop or `null` on first use. Save the business details and optional pickup text with `PUT /api/settings/business` before saving the seven-day schedule with `PUT /api/settings/hours`.
- `GET /api/pickup-instructions` exposes only the pickup text for customer tracking.

The server loads the shared validation modules from `src/utils`. Run it from the full repository.

Run `npm --prefix server test` for API tests without a database connection.
