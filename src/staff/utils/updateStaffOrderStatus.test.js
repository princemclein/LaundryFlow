import assert from 'node:assert/strict';
import test from 'node:test';
import { updateStaffOrderStatus } from './updateStaffOrderStatus.js';

test('records only a confirmed change and preserves supplied history', () => {
  const previousEvent = {
    previousStatus: null,
    newStatus: 'Received',
    changedAt: '2026-12-10T09:00:00.000Z',
    actor: 'Staff Member',
  };
  const order = {
    trackingNumber: 'existing-order',
    orderStatus: 'Received',
    statusHistory: [previousEvent],
  };

  const updated = updateStaffOrderStatus(
    order,
    'Washing',
    '2026-12-10T10:00:00.000Z',
    'Staff Member',
  );

  assert.equal(updated.orderStatus, 'Washing');
  assert.deepEqual(updated.statusHistory, [
    {
      previousStatus: 'Received',
      newStatus: 'Washing',
      changedAt: '2026-12-10T10:00:00.000Z',
      actor: 'Staff Member',
    },
    previousEvent,
  ]);
  assert.equal(order.orderStatus, 'Received');
  assert.deepEqual(order.statusHistory, [previousEvent]);
});

test('does not create history when the status is unchanged', () => {
  const order = { orderStatus: 'Received' };
  assert.equal(
    updateStaffOrderStatus(order, 'Received', '2026-12-10T10:00:00.000Z', 'Staff Member'),
    order,
  );
});
