# LaundryFlow API

Use Node.js 22.12+ and run these commands from the repository root.

1. Install dependencies with `npm ci --prefix server`.
2. If `server/.env` is missing, copy `server/.env.example` to `server/.env`.
3. In the LaundryFlow project, open **Connect** and copy the [Supabase Session pooler URI](https://supabase.com/docs/guides/database/connecting-to-postgres) into `DATABASE_URL`. Replace the password placeholder with the URL-encoded database password. Keep credentials in the server environment only.
4. Apply [database/security.sql](../database/security.sql) before starting the updated API. Run `npm --prefix server run db:check` to check the orders table, payment summary and private security tables without fetching records.
5. Run `npm --prefix server run dev` for watch mode or `npm --prefix server start` for normal startup. Restart after editing the environment file.

The default API port is 5000 and the default frontend origin is `http://localhost:5173`.

The Supabase pooler uses `verify-full` with the bundled [Supabase public root certificate](https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt). Include `prod-ca-2021.crt` when deploying the server. An explicit `sslrootcert` in the connection URI overrides this default.

- `GET /api/health` checks the Express process.
- `GET /api/health/db` returns 200 when the database check succeeds or 503 if setup is missing or unavailable.

## Admin and staff sign-in

Fresh installs use `database/laundryflow_schema.sql`. For databases created before staff invitations, apply `database/staff_auth.sql` once. It adds a unique Auth user ID and an invitation timestamp. It leaves existing staff unlinked. If an existing installation has Auth accounts, verify each staff identity and link its UUID before switching over. An email match alone grants no access.

1. In Supabase, open **Settings → API Keys**. Put the existing `sb_publishable_...` key in `server/.env` as `SUPABASE_PUBLISHABLE_KEY`. The API derives the project URL from the standard session pooler URI. For other connections, set `SUPABASE_URL=https://<project-ref>.supabase.co`. Restart the API.
2. Under **Authentication → Users**, create the shop owner's email/password account. Verify the email and copy the user UUID. Keep passwords out of source files and terminal commands.
3. From the repository root, run `node server/first-admin.js <user-uuid> "Owner Name"` with the actual UUID and name. This links a confirmed user only if the admins table is empty.
4. Run `npm ci` and `npm run dev` in the frontend project, then open [Sign in](http://localhost:5173/login). Under Staff Management, add the staff record, verify the recipient and select **Invite**. The server binds the returned Supabase UUID to the record. Linked email addresses are locked. An expired invitation can be resent after a minute if the account remains unconfirmed.
5. Signing out ends the current tab's session. Deactivating a staff record blocks subsequent API requests. The public tracking page remains accessible at `/track`.

To remove staff access, use **Deactivate** to keep the order history. If the Supabase Auth identity was deleted, verify the stored staff email before choosing **Resend invite**. A fresh invitation can replace a deleted identity only while the original staff link is unchanged. If an invitation was accepted and the account is already linked, use **Forgot password** to request a new link.

The API checks the bearer token with Supabase Auth and looks up the session, confirmed identity and role in PostgreSQL. The server connection needs read access to `auth.users` and `auth.sessions`. The public configuration endpoint only returns a project URL and publishable key. The invitation endpoint also requires a server-only secret.

### Configure invitations and password recovery

1. In Supabase Auth, disable **Allow new users to sign up** and anonymous sign-ins. Enable email confirmation, secure password changes and current-password verification. Configure a minimum password length of 15, recovery expiry and email rate limits. Enable leaked password protection when available. See [Auth settings](https://supabase.com/docs/guides/auth/general-configuration) and [password security](https://supabase.com/docs/guides/auth/password-security).
2. Set `SUPABASE_SECRET_KEY` in `server/.env` to the project's `sb_secret_...` key for invitations. Never use a `VITE_` variable, a browser or a committed file for this key. Restart the API. See [Supabase key handling](https://supabase.com/docs/guides/getting-started/api-keys).
3. Set Auth **Site URL** to the trusted frontend origin without a trailing slash. For local development use `http://localhost:5173` and open links on that machine. Use HTTPS on a deployed site. Keep redirect allowlists narrow. Configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) for staff outside the Supabase project team.
4. Edit the **Invite user** and **Reset password** [email templates](https://supabase.com/docs/guides/auth/auth-email-templates). Replace the default confirmation links with the corresponding links below. Disable email click tracking to keep one-time links private.

Invite user

```html
<a
  href="{{ .SiteURL }}/set-password#type=invite&amp;token_hash={{ .TokenHash }}"
  >Set up your staff password</a
>
```

Reset password

```html
<a
  href="{{ .SiteURL }}/set-password#type=recovery&amp;token_hash={{ .TokenHash }}"
  >Reset your password</a
>
```

The app removes the fragment from the address bar and submits the token to Supabase only when the form is submitted. Refreshing the page clears the token. Reopen the email or request a fresh link. Signed-in users can choose **Change password** in the account menu. Customers have no accounts and continue to use public tracking.

## Vercel deployment

Deploy the repository root as a Vite project. Keep the install command from `vercel.json` so both dependency sets are installed. The production frontend uses the same site's `/api` routes. Only the Vite development server uses `VITE_API_URL`.

1. Set the Vercel Production environment variables `DATABASE_URL` (Supabase pooler), `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY`. Keep secrets out of the frontend and preview deployments.
2. Set `CLIENT_ORIGIN` and the Supabase Auth Site URL to the same stable HTTPS origin without a trailing slash. Use that hostname for sign-in. Configure both email templates above.
3. Redeploy and check that `/api/auth/config` returns JSON, `/api/health/db` reports CONNECTED, and `/set-password` loads the app. If an earlier invite already confirmed the account, use Forgot password to request a new link.

### Security and monitoring

- Enable TOTP enrollment and verification in Supabase Auth before deploying. Admins should enroll promptly in a trusted browser. The API requires a verified authenticator and an AAL2 token for admin operations. Until then, the session endpoint returns only the required enrollment or verification step. See [Supabase MFA](https://supabase.com/docs/guides/auth/auth-mfa/totp).
- Keep a secured backup of the authenticator using its supported backup feature. If a device is lost, a trusted Supabase project owner must verify the administrator's identity, revoke affected sessions and reset the lost factor before re-enrollment. A password reset alone does not grant admin access.
- The API enforces a 30-minute inactivity limit against the Supabase session ID. An older session with no activity record may need to sign in again after rollout. Active tabs send a session check on input at most once every five minutes in addition to normal API traffic.
- Apply the private schema using the trusted database owner. The backend needs read and write access to both tables. Keep this schema out of the Data API. Request counters use a hash of the address and request group. Stale counters and activity records are periodically pruned.
- Per IP per calendar minute, the API accepts 30 public tracking requests, 10 invitations and 180 other requests. The process health endpoint is exempt. Excess requests return HTTP 429 with `Retry-After`. Supabase handles direct sign-in, verification and recovery requests separately. Review [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits) there.
- Search Vercel runtime logs for `laundryflow.security` to review session checks, writes and failures. Investigate repeated 401, 403, 429 or 5xx responses alongside Supabase Auth logs. Application events omit request bodies, tokens, raw addresses and tracking numbers. Platform request logs have separate retention and access controls. External alerting and archival require a separate log destination.
- The production headers in `vercel.json` allow scripts from this site and connections to this project’s Supabase origin. Update `connect-src` if changing projects. Check the deployed response headers after each configuration change.

## Orders, payments and tracking

- `GET /api/orders` lists orders. `GET /api/orders/:number` includes services, payments and status history. These routes use the same access checks as other management routes.
- `GET /api/payments` lists recorded transactions newest first. The Payments page filters the table by search, payment method and inclusive Manila dates. Summary cards cover all recorded payments and transactions. Outstanding balances count each non-cancelled order once, including orders with no payments.
- `POST /api/orders` takes `customerId` and `items` with `serviceId`, `quantity`, displayed `price` and pricing `unit` (the database enum). Optional fields are `estimatedCompletion` (YYYY-MM-DD in Manila), `amountPaid` and `paymentMethod` (Cash or GCash). The server checks current rates and saves the order in one transaction.
- `POST /api/orders/:number/payments` takes `amount` and `method`. `PATCH /api/orders/:number/status` takes `status` and requires `confirmBalance: true` for release with money due. Both require `previousStatus` and `balance` from the latest order details.
- `GET /api/tracking/:number` returns progress, dates and amounts without names, contact details or transaction records. QR codes use the frontend origin. A localhost QR link works only on the development machine.
- The API uses the signed-in staff member for intake and the current admin or staff identity for status changes.

## Dashboards and reports

- `GET /api/dashboard` serves the admin overview. Use `view=staff` for intake, processing, hold and pickup counts, `view=attention` for the full follow-up list or `view=activity` for status and payment history.
- `GET /api/reports` accepts `range=today`, `week`, `month` (default) or `custom` with inclusive `start` and `end` in YYYY-MM-DD format. Periods follow Manila time. Weeks start Monday.
- Recent Sales accepts `page` (starting at 1) and `pageSize` (5, 10, 20 or 50). The default is five payments per page, newest first. The response includes `saleCount`, `page`, `pageCount` and `pageSize`. Summary totals cover the entire selected period.
- Sales count payments by collection date. Order counts use intake date and current status. Completed means released. Balances and billed service totals exclude cancelled orders. Service amounts use the stored line subtotals, including unpaid charges.

## Staff, customers, services and shop settings

Run the frontend with `npm run dev` from the repository root. The frontend uses `http://localhost:5000` by default. Set `VITE_API_URL` to change the API origin. Keep `CLIENT_ORIGIN` in the server environment aligned with the frontend URL.

Private routes also retain the direct localhost restriction during development. Admins manage staff, services, settings and reports. Staff can register customers, receive orders, record payments and update order progress.

- `GET /api/staff` lists staff. `POST /api/staff` and `PUT /api/staff/:id` accept `name` and `email`. Use `PATCH /api/staff/:id/status` with a boolean `isActive` to change status without deleting history.
- `GET /api/customers` includes order counts and payments received. `GET /api/customers/:id` adds the customer's order history. Receive Order uses `GET /api/customers?selection=true` for names, IDs and phone numbers only.
- `POST /api/customers` and `PUT /api/customers/:id` accept `name` and `phoneNumber`. Philippine mobile numbers are stored in local `09` format. Staff can save a customer independently of the order preview.
- `GET /api/services` lists all services. Receive Order uses `GET /api/services?available=true`. Fetch a single service with `GET /api/services/:id`.
- `POST /api/services` and `PUT /api/services/:id` accept `name`, `description`, `price`, `pricingUnit` (`Per kilogram`, `Per piece`, or `Per load`) and optional boolean `isAvailable`. Use `PATCH /api/services/:id/availability` with `isAvailable` to change availability alone.
- `GET /api/settings` returns the shop or `null` on first use. Save the business details and optional pickup text with `PUT /api/settings/business` before saving the seven-day schedule with `PUT /api/settings/hours`.
- `GET /api/pickup-instructions` exposes only the pickup text for customer tracking.

The server loads the shared validation modules from `src/utils`. Run it from the full repository.

Run `npm --prefix server test` for API tests without a database connection.
