import assert from 'node:assert/strict';
import test from 'node:test';
import { pageFromHash, routeFromLocation } from './pageFromHash.js';

test('resolves dedicated dashboard pages from the URL hash', () => {
  assert.equal(pageFromHash('#orders'), 'orders');
  assert.equal(pageFromHash('#attention-orders'), 'attention-orders');
  assert.equal(pageFromHash('#recent-activity'), 'recent-activity');
  assert.equal(pageFromHash('#dashboard'), 'dashboard');
});

test('resolves admin order routes', () => {
  assert.deepEqual(routeFromLocation('/admin/orders'), {
    page: 'orders',
    trackingNumber: null,
  });
  assert.deepEqual(routeFromLocation('/admin/payments'), {
    page: 'payments',
  });
  assert.deepEqual(routeFromLocation('/admin/reports'), {
    page: 'reports',
  });
  assert.deepEqual(routeFromLocation('/admin/staff'), {
    page: 'staff',
  });
  assert.deepEqual(routeFromLocation('/admin/settings'), {
    page: 'settings',
  });
  assert.deepEqual(routeFromLocation('/admin/services'), {
    page: 'services',
  });
  assert.deepEqual(routeFromLocation('/admin/services/new'), {
    page: 'service-form',
    mode: 'create',
    serviceId: null,
  });
  assert.deepEqual(routeFromLocation('/admin/services/service-123/edit'), {
    page: 'service-form',
    mode: 'edit',
    serviceId: 'service-123',
  });
  assert.deepEqual(routeFromLocation('/admin/customers'), {
    page: 'customers',
    trackingNumber: null,
  });
  assert.deepEqual(routeFromLocation('/admin/customers/customer-123'), {
    page: 'customer-details',
    customerId: 'customer-123',
  });
  assert.deepEqual(routeFromLocation('/admin/customers/customer%2F123'), {
    page: 'customer-details',
    customerId: 'customer/123',
  });
  assert.deepEqual(routeFromLocation('/admin/customers/new'), {
    page: 'customer-form',
    mode: 'create',
    customerId: null,
  });
  assert.deepEqual(routeFromLocation('/admin/customers/customer-123/edit'), {
    page: 'customer-form',
    mode: 'edit',
    customerId: 'customer-123',
  });
  assert.deepEqual(routeFromLocation('/admin/orders/LF-2026-001'), {
    page: 'order-details',
    trackingNumber: 'LF-2026-001',
  });
});

test('resolves browser dashboard routes', () => {
  assert.deepEqual(routeFromLocation('/admin/dashboard'), {
    page: 'dashboard',
    trackingNumber: null,
  });
  assert.deepEqual(routeFromLocation('/admin/attention-orders'), {
    page: 'attention-orders',
    trackingNumber: null,
  });
  assert.deepEqual(routeFromLocation('/admin/recent-activity'), {
    page: 'recent-activity',
    trackingNumber: null,
  });
});

test('resolves staff workspace routes separately from admin routes', () => {
  assert.deepEqual(routeFromLocation('/staff'), { page: 'staff-dashboard' });
  assert.deepEqual(routeFromLocation('/staff/dashboard'), {
    page: 'staff-dashboard',
  });
  assert.deepEqual(routeFromLocation('/staff/orders'), { page: 'staff-orders' });
  assert.deepEqual(routeFromLocation('/staff/orders/new'), {
    page: 'staff-order-new',
  });
  assert.deepEqual(routeFromLocation('/staff/orders/LF-2026-001'), {
    page: 'staff-order-details',
    trackingNumber: 'LF-2026-001',
  });
  assert.deepEqual(routeFromLocation('/staff/orders/LF%202026%2F001'), {
    page: 'staff-order-details',
    trackingNumber: 'LF 2026/001',
  });
  assert.deepEqual(routeFromLocation('/admin/staff'), { page: 'staff' });
});

test('resolves public tracking entry and order URLs', () => {
  assert.deepEqual(routeFromLocation('/track'), {
    page: 'tracking',
    trackingNumber: null,
  });
  assert.deepEqual(routeFromLocation('/track/LF-2026-001'), {
    page: 'tracking',
    trackingNumber: 'LF-2026-001',
  });
  assert.deepEqual(routeFromLocation('/track/LF%202026%2F001'), {
    page: 'tracking',
    trackingNumber: 'LF 2026/001',
  });
});
