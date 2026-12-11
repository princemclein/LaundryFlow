export const ORDERS_PER_PAGE = 10;

export function getPageItems(items, page) {
  const start = (page - 1) * ORDERS_PER_PAGE;
  return items.slice(start, start + ORDERS_PER_PAGE);
}

export function shouldPaginateOrders(orderCount) {
  return orderCount > ORDERS_PER_PAGE;
}
