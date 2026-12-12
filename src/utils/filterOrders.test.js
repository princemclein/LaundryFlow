import assert from 'node:assert/strict';
import test from 'node:test';
import { filterOrders, findOrderByTrackingNumber } from './filterOrders.js';

const orders = [
  { trackingNumber: 'LF-2026-001', customer: 'Maria Santos', orderStatus: 'Received', receivedAt: '2026-12-12' },
  { trackingNumber: 'LF-2026-002', customer: 'Carlos Reyes', orderStatus: 'Washing', receivedAt: '2026-12-10' },
  { trackingNumber: 'LF-2026-003', customer: 'Angela Cruz', orderStatus: 'Received', receivedAt: '2026-12-08' },
];

test('searches by tracking number', () => {
  assert.deepEqual(filterOrders(orders, '001'), [orders[0]]);
});

test('searches by customer name', () => {
  assert.deepEqual(filterOrders(orders, 'Carlos'), [orders[1]]);
});

test('matches case-insensitively', () => {
  assert.deepEqual(filterOrders(orders, 'mARIA'), [orders[0]]);
});

test('clears to all orders', () => {
  assert.deepEqual(filterOrders(orders, '  '), orders);
});

test('filters by order status', () => {
  assert.deepEqual(filterOrders(orders, '', 'Received'), [orders[0], orders[2]]);
});

test('combines search and status filtering', () => {
  assert.deepEqual(
    filterOrders(orders, 'Maria', 'Received'),
    [orders[0]],
  );
});

test('returns no match for incompatible conditions', () => {
  assert.deepEqual(filterOrders(orders, 'Maria', 'Washing'), []);
});

test('returns all orders for All Statuses', () => {
  assert.deepEqual(filterOrders(orders, '', 'All Statuses'), orders);
});

test('filters every available order status', () => {
  const statuses = [
    'Received',
    'Washing',
    'Drying',
    'Folding and Packaging',
    'Ready for Pickup',
    'Released',
    'On Hold',
    'Cancelled',
  ];
  const statusOrders = statuses.map((orderStatus, index) => ({
    trackingNumber: `LF-2026-${index + 1}`,
    customer: `Customer ${index + 1}`,
    orderStatus,
  }));

  statuses.forEach((status, index) => {
    assert.deepEqual(filterOrders(statusOrders, '', status), [statusOrders[index]]);
  });
});

test('filters by start date only', () => {
  assert.deepEqual(
    filterOrders(orders, '', 'All Statuses', '2026-12-10'),
    [orders[0], orders[1]],
  );
});

test('filters by end date only', () => {
  assert.deepEqual(
    filterOrders(orders, '', 'All Statuses', '', '2026-12-10'),
    [orders[1], orders[2]],
  );
});

test('includes both dates in a complete range', () => {
  assert.deepEqual(
    filterOrders(orders, '', 'All Statuses', '2026-12-10', '2026-12-12'),
    [orders[0], orders[1]],
  );
});

test('combines search, status, and date filters', () => {
  assert.deepEqual(
    filterOrders(orders, 'Maria', 'Received', '2026-12-12', '2026-12-12'),
    [orders[0]],
  );
});

test('clearing dates preserves other filters', () => {
  assert.deepEqual(
    filterOrders(orders, 'Carlos', 'Washing', '', ''),
    [orders[1]],
  );
});

test('rejects an end date before the start date', () => {
  assert.deepEqual(
    filterOrders(orders, '', 'All Statuses', '2026-12-12', '2026-12-08'),
    [],
  );
});

test('finds each order by its own tracking number', () => {
  assert.equal(
    findOrderByTrackingNumber(orders, 'LF-2026-002'),
    orders[1],
  );
  assert.equal(
    findOrderByTrackingNumber(orders, 'LF-2026-001'),
    orders[0],
  );
});
