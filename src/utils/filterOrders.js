export function filterOrders(orders, searchQuery, statusFilter = 'All Statuses') {
  const query = searchQuery.trim().toLowerCase();

  return orders.filter((order) => {
    const matchesSearch = !query
      || order.trackingNumber.toLowerCase().includes(query)
      || order.customer.toLowerCase().includes(query);
    const matchesStatus = statusFilter === 'All Statuses'
      || order.orderStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });
}
