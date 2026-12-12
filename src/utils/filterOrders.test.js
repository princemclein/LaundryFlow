import assert from 'node:assert/strict';
import test from 'node:test';
import { filterOrders } from './filterOrders.js';

const orders = [
  { trackingNumber: 'LF-2026-001', customer: 'Maria Santos' },
  { trackingNumber: 'LF-2026-002', customer: 'Carlos Reyes' },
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
  assert.equal(filterOrders(orders, '  '), orders);
});
