import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateLineTotal,
  calculateOrderTotal,
  isValidOrderQuantity,
} from './orderCalculations.js';

test('calculates line totals to cents', () => {
  assert.equal(calculateLineTotal(0.1, 3), 0.3);
});

test('sums rounded line totals without floating point drift', () => {
  assert.equal(
    calculateOrderTotal([
      { service: { price: 0.1 }, quantity: 3 },
      { service: { price: 1.25 }, quantity: 2 },
    ]),
    2.8,
  );
});

test('keeps incomplete quantity drafts at zero until valid input is entered', () => {
  assert.equal(calculateLineTotal(10, ''), 0);
  assert.equal(calculateLineTotal(10, 'invalid'), 0);
});

test('requires whole quantities for piece and load services', () => {
  assert.equal(isValidOrderQuantity('1.5', 'Kilogram'), true);
  assert.equal(isValidOrderQuantity('1.5', 'Piece'), false);
  assert.equal(isValidOrderQuantity('2', 'Load'), true);
  assert.equal(isValidOrderQuantity('0', 'Kilogram'), false);
});

test('rounds fractional kilograms like the database and rejects excess precision', () => {
  assert.equal(calculateLineTotal(10.05, 0.1), 1.01);
  assert.equal(isValidOrderQuantity('0.125', 'per_kg'), true);
  assert.equal(isValidOrderQuantity('0.1255', 'per_kg'), false);
  assert.equal(isValidOrderQuantity('1.5', 'per_piece'), false);
  assert.equal(isValidOrderQuantity(true, 'per_kg'), false);
});
