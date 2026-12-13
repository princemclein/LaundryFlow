import assert from 'node:assert/strict';
import test from 'node:test';
import { validateStaffForm } from './validateStaffForm.js';

test('requires all fields when adding staff', () => {
  assert.deepEqual(validateStaffForm({}), {
    name: 'Full name is required.',
    email: 'Email address is required.',
    password: 'Password is required.',
    confirmPassword: 'Password confirmation is required.',
  });
});

test('validates email format and matching passwords', () => {
  assert.deepEqual(validateStaffForm({
    name: 'Laundry Staff',
    email: 'invalid-email',
    password: 'first',
    confirmPassword: 'second',
  }), {
    email: 'Enter a valid email address.',
    confirmPassword: 'Passwords do not match.',
  });
});

test('does not request passwords when editing staff details', () => {
  assert.deepEqual(validateStaffForm({
    name: 'Laundry Staff',
    email: 'staff@example.com',
  }, true), {});
});
