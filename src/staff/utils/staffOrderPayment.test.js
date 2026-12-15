import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getStaffPaymentSummary,
  parseStaffPaymentAmount,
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
  assert.equal(partial.amountPaid, '₱60.00');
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
  assert.equal(paid.amountPaid, '₱100.00');
  assert.equal(paid.outstandingBalance, 0);
  assert.equal(paid.paymentStatus, 'Paid');
});

test('rejects zero, unavailable, and over-balance payments', () => {
  const order = { totalAmountValue: 50, amountPaidValue: 20 };
  assert.equal(recordStaffPayment(order, { amount: 0, method: 'Cash', paidAt: 'now' }), null);
  assert.equal(recordStaffPayment(order, { amount: 31, method: 'Cash', paidAt: 'now' }), null);
  assert.equal(recordStaffPayment({}, { amount: 10, method: 'Cash', paidAt: 'now' }), null);
});

test('validates positive payment amounts with up to two decimal places for strings and numbers', () => {
  assert.equal(parseStaffPaymentAmount(25), 25);
  assert.equal(parseStaffPaymentAmount('25'), 25);
  assert.equal(parseStaffPaymentAmount(19.99), 19.99);
  assert.equal(parseStaffPaymentAmount('19.99'), 19.99);
  assert.equal(parseStaffPaymentAmount('19.5'), 19.5);
  assert.equal(parseStaffPaymentAmount('.75'), 0.75);
  assert.equal(parseStaffPaymentAmount(' 0.01 '), 0.01);
  assert.equal(parseStaffPaymentAmount(0.01), 0.01);

  for (const invalid of [
    0,
    -0,
    '0',
    '0.00',
    -10,
    '-10',
    -0.01,
    '-0.01',
    '',
    '   ',
    'abc',
    '1e2',
    '+10',
    '10.',
    '10,50',
    NaN,
    Infinity,
    null,
    undefined,
    0.001,
    '0.001',
    10.123,
    '10.123',
    1.005,
    '10.990',
  ]) {
    assert.equal(parseStaffPaymentAmount(invalid), null);
  }
});

test('records rounded two-decimal values consistently in payment records and order totals', () => {
  const order = {
    totalAmountValue: 100.3,
    amountPaidValue: 0.1,
    paymentRecords: [{ amount: 0.1, method: 'Cash', paidAt: 'initial' }],
  };

  const invalid = recordStaffPayment(order, {
    amount: '10.123',
    method: 'Cash',
    paidAt: 'bad',
  });
  assert.equal(invalid, null);

  const invalidNumeric = recordStaffPayment(order, {
    amount: 0.001,
    method: 'Cash',
    paidAt: 'bad-number',
  });
  assert.equal(invalidNumeric, null);

  const paid = recordStaffPayment(order, {
    amount: '100.20',
    method: 'GCash',
    paidAt: 'final',
  });
  assert.equal(paid.paymentRecords.at(-1).amount, 100.2);
  assert.equal(paid.amountPaidValue, 100.3);
  assert.equal(paid.outstandingBalance, 0);
  assert.equal(paid.paymentStatus, 'Paid');
});

test('rejects payments for cancelled orders while allowing released orders with a balance', () => {
  const cancelledOrder = {
    orderStatus: 'Cancelled',
    totalAmountValue: 540,
    amountPaidValue: 0,
    outstandingBalance: 540,
    paymentStatus: 'Unpaid',
    paymentRecords: [],
  };
  assert.equal(
    recordStaffPayment(cancelledOrder, { amount: 100, method: 'Cash', paidAt: 'now' }),
    null,
  );
  assert.equal(cancelledOrder.paymentRecords.length, 0);

  const releasedOrder = {
    orderStatus: 'Released',
    totalAmountValue: 540,
    amountPaidValue: 200,
    outstandingBalance: 340,
    paymentStatus: 'Partially Paid',
    paymentRecords: [{ amount: 200, method: 'Cash', paidAt: 'earlier' }],
  };
  const updated = recordStaffPayment(releasedOrder, {
    amount: 340,
    method: 'GCash',
    paidAt: 'settled',
  });
  assert.equal(updated.amountPaidValue, 540);
  assert.equal(updated.amountPaid, '₱540.00');
  assert.equal(updated.outstandingBalance, 0);
  assert.equal(updated.paymentStatus, 'Paid');
  assert.equal(updated.paymentRecords.length, 2);
});

test('handles null/undefined orders and empty amountPaid fallback safely in getStaffPaymentSummary', () => {
  assert.deepEqual(getStaffPaymentSummary(null), {
    totalAmount: null,
    previouslyPaid: null,
    remainingBalance: null,
    paymentStatus: null,
  });
  assert.deepEqual(getStaffPaymentSummary(undefined), {
    totalAmount: null,
    previouslyPaid: null,
    remainingBalance: null,
    paymentStatus: null,
  });

  assert.deepEqual(
    getStaffPaymentSummary({
      totalAmount: 'P1,000.00',
      amountPaid: '',
      paymentRecords: [{ amount: 250 }],
    }),
    {
      totalAmount: 1000,
      previouslyPaid: 250,
      remainingBalance: 750,
      paymentStatus: 'Partially Paid',
    },
  );

  assert.deepEqual(
    getStaffPaymentSummary({
      totalAmount: 'P1,000.00',
      amountPaid: '   ',
    }),
    {
      totalAmount: 1000,
      previouslyPaid: null,
      remainingBalance: null,
      paymentStatus: null,
    },
  );
});
