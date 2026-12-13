export const ORDERS_PER_PAGE = 10;

export function getPageItems(items, page, pageSize = ORDERS_PER_PAGE) {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

export function shouldPaginateOrders(orderCount) {
  return orderCount > ORDERS_PER_PAGE;
}
