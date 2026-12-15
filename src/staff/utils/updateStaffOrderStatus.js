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

  return {
    ...order,
    orderStatus: newStatus,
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
