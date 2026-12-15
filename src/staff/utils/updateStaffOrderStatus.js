export function updateStaffOrderStatus(order, newStatus, changedAt, actor) {
  if (!order || !newStatus || order.orderStatus === newStatus) return order;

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
