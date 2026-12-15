import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isTerminalOrderStatus,
  updateStaffOrderStatus,
} from './updateStaffOrderStatus.js';

test('records only a confirmed change and preserves supplied history', () => {
  const previousEvent = {
    previousStatus: null,
    newStatus: 'Received',
    changedAt: '2026-12-10T09:00:00.000Z',
    actor: 'Staff Member',
  };
  const order = {
    trackingNumber: 'existing-order',
    orderStatus: 'Received',
    statusHistory: [previousEvent],
  };

  const updated = updateStaffOrderStatus(
    order,
    'Washing',
    '2026-12-10T10:00:00.000Z',
    'Staff Member',
  );

  assert.equal(updated.orderStatus, 'Washing');
  assert.deepEqual(updated.statusHistory, [
    {
      previousStatus: 'Received',
      newStatus: 'Washing',
      changedAt: '2026-12-10T10:00:00.000Z',
      actor: 'Staff Member',
    },
    previousEvent,
  ]);
  assert.equal(order.orderStatus, 'Received');
  assert.deepEqual(order.statusHistory, [previousEvent]);
});

test('does not create history when the status is unchanged', () => {
  const order = { orderStatus: 'Received' };
  assert.equal(
    updateStaffOrderStatus(order, 'Received', '2026-12-10T10:00:00.000Z', 'Staff Member'),
    order,
  );
});

test('prevents Released and Cancelled orders from transitioning to any other status', () => {
  const targetStatuses = [
    'Received',
    'Washing',
    'Drying',
    'Folding and Packaging',
    'Ready for Pickup',
    'Released',
    'On Hold',
    'Cancelled',
  ];

  for (const terminalStatus of ['Released', 'Cancelled']) {
    assert.equal(isTerminalOrderStatus(terminalStatus), true);
    const history = [
      {
        previousStatus: 'Ready for Pickup',
        newStatus: terminalStatus,
        changedAt: '2026-12-11T09:00:00.000Z',
        actor: 'Staff Member',
      },
    ];
    const order = {
      trackingNumber: `order-${terminalStatus.toLowerCase()}`,
      orderStatus: terminalStatus,
      statusHistory: history,
    };

    for (const nextStatus of targetStatuses) {
      const result = updateStaffOrderStatus(
        order,
        nextStatus,
        '2026-12-12T10:00:00.000Z',
        'Staff Member',
      );
      assert.equal(result, order);
      assert.equal(result.orderStatus, terminalStatus);
      assert.equal(result.statusHistory.length, 1);
    }
  }
});

test('allows valid transitions from non-terminal statuses including to terminal statuses', () => {
  assert.equal(isTerminalOrderStatus('Ready for Pickup'), false);
  assert.equal(isTerminalOrderStatus('On Hold'), false);

  const readyOrder = {
    orderStatus: 'Ready for Pickup',
    actualPickupDate: null,
    statusHistory: [],
  };
  const releasedAt = '2026-12-12T11:00:00.000Z';
  const releasedOrder = updateStaffOrderStatus(
    readyOrder,
    'Released',
    releasedAt,
    'Staff Member',
  );
  assert.equal(releasedOrder.orderStatus, 'Released');
  assert.equal(releasedOrder.actualPickupDate, releasedAt);
  assert.equal(releasedOrder.statusHistory.length, 1);
  assert.equal(readyOrder.actualPickupDate, null);

  const onHoldOrder = {
    orderStatus: 'On Hold',
    actualPickupDate: null,
    statusHistory: [],
  };
  const cancelledOrder = updateStaffOrderStatus(
    onHoldOrder,
    'Cancelled',
    '2026-12-12T11:30:00.000Z',
    'Staff Member',
  );
  assert.equal(cancelledOrder.orderStatus, 'Cancelled');
  assert.equal(cancelledOrder.actualPickupDate, null);
  assert.equal(cancelledOrder.statusHistory.length, 1);
});

test('does not overwrite or set actualPickupDate on failed or terminal transitions', () => {
  const alreadyReleased = {
    orderStatus: 'Released',
    actualPickupDate: '2026-12-11T09:00:00.000Z',
    statusHistory: [],
  };
  const releasedAttempt = updateStaffOrderStatus(
    alreadyReleased,
    'Ready for Pickup',
    '2026-12-12T12:00:00.000Z',
    'Staff Member',
  );
  assert.equal(releasedAttempt, alreadyReleased);
  assert.equal(releasedAttempt.actualPickupDate, '2026-12-11T09:00:00.000Z');

  const alreadyCancelled = {
    orderStatus: 'Cancelled',
    actualPickupDate: null,
    statusHistory: [],
  };
  const cancelledAttempt = updateStaffOrderStatus(
    alreadyCancelled,
    'Released',
    '2026-12-12T12:00:00.000Z',
    'Staff Member',
  );
  assert.equal(cancelledAttempt, alreadyCancelled);
  assert.equal(cancelledAttempt.actualPickupDate, null);

  const readyOrder = {
    orderStatus: 'Ready for Pickup',
    actualPickupDate: null,
    statusHistory: [],
  };
  const autoTimestampRelease = updateStaffOrderStatus(
    readyOrder,
    'Released',
    undefined,
    'Staff Member',
  );
  assert.equal(autoTimestampRelease.orderStatus, 'Released');
  assert.equal(Number.isNaN(Date.parse(autoTimestampRelease.actualPickupDate)), false);
});
