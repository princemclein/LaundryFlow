import assert from 'node:assert/strict';
import test from 'node:test';
import { getPublicTrackingUrl } from './trackingUrl.js';

test('creates a public tracking URL for the selected order', () => {
  assert.equal(
    getPublicTrackingUrl('LF-2026-001', 'https://laundryflow.test'),
    'https://laundryflow.test/track/LF-2026-001',
  );
});

test('encodes special tracking number characters', () => {
  assert.equal(
    getPublicTrackingUrl('LF 2026/001', 'https://laundryflow.test'),
    'https://laundryflow.test/track/LF%202026%2F001',
  );
});
