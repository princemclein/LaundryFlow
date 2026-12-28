import assert from 'node:assert/strict';
import test from 'node:test';
import { validateCustomerForm } from './validateCustomerForm.js';

test('rejects malformed customer fields and names beyond the database limit', () => {
  assert.ok(validateCustomerForm({ name: 'A'.repeat(151) }).name);
  assert.equal(validateCustomerForm({ name: 'A'.repeat(150) }).name, undefined);
  assert.ok(validateCustomerForm({ name: 123 }).name);
  assert.ok(validateCustomerForm({ phoneNumber: ['09175550142'] }).phoneNumber);
});

test('requires a customer name and phone number', () => {
  assert.deepEqual(validateCustomerForm({ name: ' ', phoneNumber: '' }), {
    name: 'Customer name is required.',
    phoneNumber: 'Phone number is required.',
  });
});

test('accepts formatted local and international Philippine numbers', () => {
  assert.deepEqual(validateCustomerForm({
    name: 'Maria Santos',
    phoneNumber: '0917 555 0142',
  }), {});
  assert.deepEqual(validateCustomerForm({
    name: 'Maria Santos',
    phoneNumber: '+63 (917) 555-0142',
  }), {});
});

test('rejects invalid phone numbers', () => {
  assert.equal(validateCustomerForm({
    name: 'Maria Santos',
    phoneNumber: '12345',
  }).phoneNumber, 'Enter a valid Philippine phone number.');
});
