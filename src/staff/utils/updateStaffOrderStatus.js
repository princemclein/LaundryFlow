const TERMINAL_ORDER_STATUSES = new Set(['Released', 'Cancelled']);

export function isTerminalOrderStatus(status) {
  return TERMINAL_ORDER_STATUSES.has(status);
}

export function updateStaffOrderStatus(order, newStatus, changedAt, actor) {
  if (
    !order
    || !newStatus
    || order.orderStatus === newStatus
    || isTerminalOrderStatus(order.orderStatus)
  ) {
    return order;
  }

  const actualPickupDate = changedAt ?? new Date().toISOString();

  return {
    ...order,
    orderStatus: newStatus,
    ...(newStatus === 'Released' ? { actualPickupDate } : {}),
    statusHistory: [
      {
        previousStatus: order.orderStatus ?? null,
        newStatus,
        changedAt,
        actor,
      },
      ...(order.statusHistory ?? []),
    ],
  };
}
