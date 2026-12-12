export function pageFromHash(hash) {
  if (hash === '#orders') return 'orders';
  if (hash === '#attention-orders') return 'attention-orders';
  if (hash === '#recent-activity') return 'recent-activity';
  return 'dashboard';
}

export function routeFromLocation(pathname, hash = '') {
  if (pathname === '/admin/orders') return { page: 'orders', trackingNumber: null };

  if (pathname.startsWith('/admin/orders/')) {
    let trackingNumber = pathname.slice('/admin/orders/'.length);
    try {
      trackingNumber = decodeURIComponent(trackingNumber);
    } catch {
      trackingNumber = '';
    }
    return { page: 'order-details', trackingNumber };
  }

  return { page: pageFromHash(hash), trackingNumber: null };
}
