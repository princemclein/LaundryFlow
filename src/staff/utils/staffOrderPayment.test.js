import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getStaffPaymentSummary,
  recordStaffPayment,
} from './staffOrderPayment.js';

test('calculates the payment summary from supplied order payment data', () => {
  assert.deepEqual(
    getStaffPaymentSummary({
      totalAmount: 'P1,000.00',
      paymentRecords: [{ amount: 250 }, { amount: 100 }],
    }),
    {
      totalAmount: 1000,
      previouslyPaid: 350,
      remainingBalance: 650,
      paymentStatus: 'Partially Paid',
    },
  );
});

test('records partial and full payments without mutating the order', () => {
  const order = {
    totalAmountValue: 100,
    amountPaidValue: 25,
    paymentRecords: [{ amount: 25, method: 'Cash', paidAt: 'previous' }],
  };
  const partial = recordStaffPayment(order, {
    amount: 35,
    method: 'GCash',
    paidAt: 'partial',
  });
  assert.equal(partial.amountPaidValue, 60);
  assert.equal(partial.outstandingBalance, 40);
  assert.equal(partial.paymentStatus, 'Partially Paid');
  assert.equal(partial.paymentRecords.length, 2);
  assert.equal(order.paymentRecords.length, 1);

  const paid = recordStaffPayment(partial, {
    amount: 40,
    method: 'Cash',
    paidAt: 'full',
  });
  assert.equal(paid.amountPaidValue, 100);
  assert.equal(paid.outstandingBalance, 0);
  assert.equal(paid.paymentStatus, 'Paid');
});

test('rejects zero, unavailable, and over-balance payments', () => {
  const order = { totalAmountValue: 50, amountPaidValue: 20 };
  assert.equal(recordStaffPayment(order, { amount: 0, method: 'Cash', paidAt: 'now' }), null);
  assert.equal(recordStaffPayment(order, { amount: 31, method: 'Cash', paidAt: 'now' }), null);
  assert.equal(recordStaffPayment({}, { amount: 10, method: 'Cash', paidAt: 'now' }), null);
});
