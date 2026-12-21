export function filterOrders(
  orders,
  searchQuery,
  statusFilter = 'All Statuses',
  startDate = '',
  endDate = '',
) {
  const query = searchQuery.trim().toLowerCase();
  const invalidDateRange = Boolean(startDate && endDate && endDate < startDate);

  if (invalidDateRange) return [];

  return orders.filter((order) => {
    const matchesSearch = !query
      || (order.trackingNumber ?? "").toLowerCase().includes(query)
      || (order.customer ?? "").toLowerCase().includes(query);
    const matchesStatus = statusFilter === 'All Statuses'
      || order.orderStatus === statusFilter;
    const matchesStartDate = !startDate || order.receivedAt >= startDate;
    const matchesEndDate = !endDate || order.receivedAt <= endDate;

    return matchesSearch && matchesStatus && matchesStartDate && matchesEndDate;
  });
}

export function findOrderByTrackingNumber(orders, trackingNumber) {
  return orders.find((order) => order.trackingNumber === trackingNumber);
}
