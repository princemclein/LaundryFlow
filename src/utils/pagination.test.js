import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getPageItems,
  ORDERS_PER_PAGE,
  shouldPaginateOrders,
} from './pagination.js';

test('paginates orders in groups of ten, including the final partial page', () => {
  const orders = Array.from({ length: 21 }, (_, index) => index + 1);

  assert.deepEqual(getPageItems(orders, 1), orders.slice(0, ORDERS_PER_PAGE));
  assert.deepEqual(
    getPageItems(orders, 2),
    orders.slice(ORDERS_PER_PAGE, ORDERS_PER_PAGE * 2),
  );
  assert.deepEqual(
    getPageItems(orders, 3),
    orders.slice(ORDERS_PER_PAGE * 2),
  );
});

test('paginates using the selected page size', () => {
  const orders = Array.from({ length: 51 }, (_, index) => index + 1);

  for (const pageSize of [5, 10, 20, 50]) {
    assert.deepEqual(
      getPageItems(orders, 2, pageSize),
      orders.slice(pageSize, pageSize * 2),
    );
  }
});

test('only enables pagination when there are more than ten orders', () => {
  assert.equal(shouldPaginateOrders(ORDERS_PER_PAGE), false);
  assert.equal(shouldPaginateOrders(ORDERS_PER_PAGE + 1), true);
});
