import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { mockOrders } from '../../data/mockOrders.js';

test('only ready orders show pickup instructions with the remaining balance', async (t) => {
  const vite = await createServer({
    server: { middlewareMode: true, watch: null, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  t.after(() => vite.close());
  const { default: Tracking } = await vite.ssrLoadModule('/src/customer/pages/CustomerTracking.jsx');
  const render = (order) => renderToStaticMarkup(createElement(Tracking, {
    orders: [order],
    trackingNumber: order.trackingNumber,
  }));

  for (const order of mockOrders) {
    assert.equal(render(order).includes('Pickup instructions'), order.orderStatus === 'Ready for Pickup');
  }

  const ready = { ...mockOrders[0], orderStatus: 'Ready for Pickup', totalAmountValue: 500 };
  assert.match(render({ ...ready, paymentRecords: [] }), /₱500\.00.*at pickup/);
  assert.match(render({ ...ready, paymentRecords: [{ amount: 200 }] }), /₱300\.00.*at pickup/);
  assert.match(render({ ...ready, paymentRecords: [{ amount: 500 }] }), /No payment is due/);
});
