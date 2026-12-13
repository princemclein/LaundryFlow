import assert from 'node:assert/strict';
import test from 'node:test';
import { mockCustomers } from './mockCustomers.js';
import { mockOrders } from './mockOrders.js';

test('provides three customers linked to their existing orders', () => {
  assert.equal(mockCustomers.length, 3);

  for (const customer of mockCustomers) {
    const customerOrders = mockOrders.filter(
      (order) => order.customerId === customer.id,
    );
    assert.equal(customerOrders.length, customer.totalOrders);
  }
});
