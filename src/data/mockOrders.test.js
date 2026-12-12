import assert from 'node:assert/strict';
import test from 'node:test';
import { mockOrders, updateOrderStatus } from './mockOrders.js';

test('updates only the selected order status', () => {
  const updated = updateOrderStatus(
    mockOrders,
    'LF-2026-001',
    'Washing',
  );

  assert.equal(updated[0].orderStatus, 'Washing');
  assert.equal(updated[1].orderStatus, 'Washing');
  assert.equal(updated[2].orderStatus, 'Received');
});

test('retains separate status values for different orders', () => {
  const firstUpdate = updateOrderStatus(
    mockOrders,
    'LF-2026-002',
    'Drying',
  );
  const secondUpdate = updateOrderStatus(
    firstUpdate,
    'LF-2026-003',
    'Ready for Pickup',
  );

  assert.equal(secondUpdate[1].orderStatus, 'Drying');
  assert.equal(secondUpdate[2].orderStatus, 'Ready for Pickup');
  assert.equal(secondUpdate[0].orderStatus, 'Ready for Pickup');
});
