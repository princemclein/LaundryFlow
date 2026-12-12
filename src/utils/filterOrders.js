export function filterOrders(orders, searchQuery) {
  const query = searchQuery.trim().toLowerCase();

  if (!query) return orders;

  return orders.filter((order) =>
    order.trackingNumber.toLowerCase().includes(query)
    || order.customer.toLowerCase().includes(query),
  );
}
