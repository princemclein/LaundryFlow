-- Existing LaundryFlow installs. Never grant a login based only on a matching email.
BEGIN;
SET LOCAL lock_timeout = '3s';
ALTER TABLE public.staff
  ADD COLUMN IF NOT EXISTS auth_user_id uuid UNIQUE,
  ADD COLUMN IF NOT EXISTS invited_at timestamptz;
COMMIT;
