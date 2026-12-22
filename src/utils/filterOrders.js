export function filterOrders(
  orders,
  searchQuery,
  statusFilter = 'All Statuses',
  startDate = '',
  endDate = '',
) {
  const query = searchQuery.trim().toLowerCase();

  // Prevent filtering when the selected date range is invalid.
  const invalidDateRange = Boolean(startDate && endDate && endDate < startDate);

  if (invalidDateRange) return [];

  return orders.filter((order) => {
    // Match orders using their tracking number or customer name.
    const matchesSearch = !query
      || (order.trackingNumber ?? "").toLowerCase().includes(query)
      || (order.customer ?? "").toLowerCase().includes(query);

    // Match the selected order status.
    const matchesStatus = statusFilter === 'All Statuses'
      || order.orderStatus === statusFilter;

    // Include orders within the selected receiving date range.
    const matchesStartDate = !startDate || order.receivedAt >= startDate;
    const matchesEndDate = !endDate || order.receivedAt <= endDate;

    return matchesSearch && matchesStatus && matchesStartDate && matchesEndDate;
  });
}

export function findOrderByTrackingNumber(orders, trackingNumber) {
  // Return the order matching the exact tracking number.
  return orders.find((order) => order.trackingNumber === trackingNumber);
}