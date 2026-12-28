import assert from 'node:assert/strict';
import test from 'node:test';
import { validateStaffForm } from './validateStaffForm.js';

test('requires all fields when adding staff', () => {
  assert.deepEqual(validateStaffForm({}), {
    name: 'Full name is required.',
    email: 'Email address is required.',
  });
});

test('validates email format and the database name limit', () => {
  assert.deepEqual(validateStaffForm({
    name: 'a'.repeat(151),
    email: 'invalid-email',
  }), {
    email: 'Enter a valid email address.',
    name: 'Use 150 characters or fewer.',
  });
});

test('accepts staff details without login credentials', () => {
  assert.deepEqual(validateStaffForm({
    name: 'Laundry Staff',
    email: 'staff@example.com',
  }), {});
});
