import assert from 'node:assert/strict';
import test from 'node:test';
import {
  validateBusinessInfo,
  validateOperatingHours,
} from './validateSettings.js';

test('requires business information and validates email', () => {
  assert.deepEqual(validateBusinessInfo({}), {
    shopName: 'Laundry shop name is required.',
    contactNumber: 'Contact number is required.',
    businessEmail: 'Business email is required.',
    businessAddress: 'Business address is required.',
  });

  assert.deepEqual(validateBusinessInfo({
    shopName: 'Laundry Shop',
    contactNumber: '09123456789',
    businessEmail: 'not-an-email',
    businessAddress: 'Manila',
  }), {
    businessEmail: 'Enter a valid email address.',
  });
});

test('requires valid hours only for enabled days', () => {
  assert.deepEqual(validateOperatingHours({
    Monday: { enabled: true, openingTime: '09:00', closingTime: '09:00' },
    Tuesday: { enabled: false, openingTime: '', closingTime: '' },
  }), {
    Monday: {
      closingTime: 'Closing time must be later than opening time.',
    },
  });
});

test('accepts a valid enabled schedule and disabled empty days', () => {
  assert.deepEqual(validateOperatingHours({
    Monday: { enabled: true, openingTime: '09:00', closingTime: '17:00' },
    Tuesday: { enabled: false, openingTime: '', closingTime: '' },
  }), {});
});

test('rejects malformed schedules and times outside the 24-hour clock', () => {
  assert.ok(validateOperatingHours({ Monday: null }).schedule);
  assert.ok(validateOperatingHours({ Unknown: { enabled: false } }).schedule);
  const errors = validateOperatingHours({
    Friday: { enabled: true, openingTime: '08:60', closingTime: '25:00' },
  });
  assert.ok(errors.Friday.openingTime);
  assert.ok(errors.Friday.closingTime);
});
