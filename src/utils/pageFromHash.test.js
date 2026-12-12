import assert from 'node:assert/strict';
import test from 'node:test';
import { pageFromHash } from './pageFromHash.js';

test('resolves dedicated dashboard pages from the URL hash', () => {
  assert.equal(pageFromHash('#orders'), 'orders');
  assert.equal(pageFromHash('#attention-orders'), 'attention-orders');
  assert.equal(pageFromHash('#recent-activity'), 'recent-activity');
  assert.equal(pageFromHash('#dashboard'), 'dashboard');
});
