-- Apply after laundryflow_schema.sql and before deploying the hardened API.
BEGIN;
CREATE SCHEMA IF NOT EXISTS laundryflow_private;
REVOKE ALL ON SCHEMA laundryflow_private FROM PUBLIC;

CREATE TABLE IF NOT EXISTS laundryflow_private.request_limits (
  bucket text PRIMARY KEY,
  minute timestamptz NOT NULL,
  hits integer NOT NULL
);
CREATE INDEX IF NOT EXISTS request_limits_minute ON laundryflow_private.request_limits (minute);

CREATE TABLE IF NOT EXISTS laundryflow_private.session_activity (
  session_id uuid PRIMARY KEY,
  last_seen timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS session_activity_seen ON laundryflow_private.session_activity (last_seen);
ALTER TABLE laundryflow_private.request_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE laundryflow_private.session_activity ENABLE ROW LEVEL SECURITY;
COMMIT;
