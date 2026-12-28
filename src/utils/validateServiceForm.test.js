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

test('service prices fit the database without rounding or coercing non-prices', () => {
  for (const price of ['0.01', 25, '99999999.99']) {
    assert.equal(validateServiceForm({ price }).price, undefined);
  }
  for (const price of ['0.001', '100000000', '1e2', '0x10', true, [50], null]) {
    assert.ok(validateServiceForm({ price }).price);
  }
});

test('service fields accept the three supported units and reject malformed values', () => {
  for (const pricingUnit of ['Per kilogram', 'Per piece', 'Per load']) {
    assert.equal(validateServiceForm({ pricingUnit }).pricingUnit, undefined);
  }
  const errors = validateServiceForm({
    name: 'a'.repeat(101), description: {}, pricingUnit: 'Per bag', isAvailable: 'false', price: 25,
  });
  assert.deepEqual(Object.keys(errors).sort(), ['description', 'isAvailable', 'name', 'pricingUnit']);
});
