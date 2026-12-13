import assert from 'node:assert/strict';
import test from 'node:test';
import { validateServiceForm } from './validateServiceForm.js';

test('requires service name, description, pricing unit, and price', () => {
  assert.deepEqual(validateServiceForm({}), {
    name: 'Service name is required.',
    description: 'Description is required.',
    pricingUnit: 'Pricing unit is required.',
    price: 'Price is required.',
  });
});

test('requires a price greater than zero', () => {
  const service = {
    name: 'Wash and Fold',
    description: 'Wash and fold laundry.',
    pricingUnit: 'Per kilogram',
    price: '0',
  };

  assert.equal(
    validateServiceForm(service).price,
    'Price must be greater than zero.',
  );
  assert.deepEqual(validateServiceForm({ ...service, price: '125.50' }), {});
});
