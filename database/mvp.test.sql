-- Run against a test database after loading laundryflow_schema.sql.
-- Explicit test IDs avoid advancing identity sequences. All writes roll back.
BEGIN;
SET LOCAL search_path = public;

DO $$
DECLARE
  summary record;
  first_code text;
BEGIN
  INSERT INTO business_settings (shop_name, pickup_instructions)
    VALUES ('Test laundry', 'Show your receipt.');
  INSERT INTO staff (staff_id, full_name, email) VALUES (-1, 'Test staff', 'staff@example.test');
  INSERT INTO customers (customer_id, full_name) VALUES (-1, 'Test customer');
  INSERT INTO services (service_id, service_name, price, pricing_unit)
    VALUES (-1, 'Wash', 50.25, 'per_kg'), (-2, 'Press', 25, 'per_piece');
  INSERT INTO orders (order_id, customer_id, staff_id) VALUES (-1, -1, -1), (-2, -1, -1);
  SELECT tracking_number INTO STRICT first_code FROM orders WHERE order_id = -1;
  ASSERT first_code <> '' AND first_code <> (SELECT tracking_number FROM orders WHERE order_id = -2);
  ASSERT (SELECT status = 'received' FROM orders WHERE tracking_number = first_code);

  INSERT INTO order_items (order_item_id, order_id, service_id, quantity)
    VALUES (-1, -1, -1, 1.5), (-2, -1, -2, 2);
  SELECT * INTO STRICT summary FROM order_payment_summary WHERE order_id = -1;
  ASSERT summary.total_amount = 125.38 AND summary.payment_status = 'unpaid';
  UPDATE services SET price = 75 WHERE service_id = -1;
  UPDATE order_items SET quantity = 2 WHERE order_item_id = -1;
  ASSERT (SELECT total_amount = 150.50 FROM orders WHERE order_id = -1);
  UPDATE order_items SET order_id = -2 WHERE order_item_id = -2;
  ASSERT (SELECT total_amount = 50 FROM orders WHERE order_id = -2);
  DELETE FROM order_items WHERE order_item_id = -2;
  ASSERT (SELECT total_amount = 0 FROM orders WHERE order_id = -2);

  INSERT INTO payments (payment_id, order_id, amount_paid, payment_method)
    VALUES (-1, -1, 50, 'cash');
  SELECT * INTO STRICT summary FROM order_payment_summary WHERE order_id = -1;
  ASSERT summary.payment_status = 'partially_paid' AND summary.outstanding_balance = 50.50;
  INSERT INTO payments (payment_id, order_id, amount_paid, payment_method)
    VALUES (-2, -1, 50.50, 'gcash');
  SELECT * INTO STRICT summary FROM order_payment_summary WHERE order_id = -1;
  ASSERT summary.payment_status = 'paid' AND summary.outstanding_balance = 0;

  BEGIN
    INSERT INTO payments (payment_id, order_id, amount_paid, payment_method)
      VALUES (-3, -1, -1, 'cash');
    RAISE EXCEPTION 'Negative payment accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
END;
$$;

ROLLBACK;
