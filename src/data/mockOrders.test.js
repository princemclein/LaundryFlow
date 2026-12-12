import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculatePaymentSummary,
  createInitialStatusHistory,
  mockOrders,
  updateOrderStatus,
} from './mockOrders.js';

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

test('creates the initial status as the first history event', () => {
  const order = { ...mockOrders[0], statusHistory: undefined };
  assert.deepEqual(createInitialStatusHistory(order), [{
    previousStatus: null,
    newStatus: 'Ready for Pickup',
    changedAt: '2026-12-12T09:00:00',
    actor: 'System',
  }]);
});

test('prepends a status change to the selected order history', () => {
  const orders = mockOrders.map((order) => ({
    ...order,
    statusHistory: createInitialStatusHistory(order),
  }));
  const updated = updateOrderStatus(
    orders,
    'LF-2026-001',
    'Washing',
    '2026-12-12T10:30:00',
    'Admin',
  );

  assert.equal(updated[0].statusHistory[0].previousStatus, 'Ready for Pickup');
  assert.equal(updated[0].statusHistory[0].newStatus, 'Washing');
  assert.equal(updated[0].statusHistory[1].previousStatus, null);
  assert.equal(updated[1].statusHistory.length, 1);
});

test('calculates an unpaid payment summary', () => {
  const summary = calculatePaymentSummary({
    totalAmountValue: 620,
    paymentRecords: [],
  });

  assert.deepEqual(summary, {
    totalAmount: 620,
    totalPaid: 0,
    outstandingBalance: 620,
    paymentStatus: 'Unpaid',
  });
});

test('calculates a partially paid payment summary', () => {
  const summary = calculatePaymentSummary({
    totalAmountValue: 850,
    paymentRecords: [{ amount: 500 }],
  });

  assert.deepEqual(summary, {
    totalAmount: 850,
    totalPaid: 500,
    outstandingBalance: 350,
    paymentStatus: 'Partially Paid',
  });
});

test('calculates a fully paid payment summary', () => {
  const summary = calculatePaymentSummary({
    totalAmountValue: 1250,
    paymentRecords: [{ amount: 1250 }],
  });

  assert.deepEqual(summary, {
    totalAmount: 1250,
    totalPaid: 1250,
    outstandingBalance: 0,
    paymentStatus: 'Paid',
  });
});
