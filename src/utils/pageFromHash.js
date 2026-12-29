export function pageFromHash(hash) {
  if (hash === '#orders') return 'orders';
  if (hash === '#attention-orders') return 'attention-orders';
  if (hash === '#recent-activity') return 'recent-activity';
  return 'dashboard';
}

export function routeFromLocation(pathname, hash = '') {
  if (/(?:^#|&)(?:access_token|refresh_token)=/.test(hash)) {
    return { page: 'set-password', link: null };
  }
  if (pathname === '/forgot-password') return { page: 'forgot-password' };
  if (pathname === '/change-password') return { page: 'change-password' };
  if (pathname === '/set-password') {
    const params = new URLSearchParams(hash.slice(1));
    const type = params.get('type');
    const token = params.get('token_hash');
    const valid = ['invite', 'recovery'].includes(type) && /^[a-zA-Z0-9_-]{20,256}$/.test(token ?? '');
    return { page: 'set-password', link: valid ? { type, token_hash: token } : null };
  }
  if (pathname === '/staff' || pathname === '/staff/' || pathname === '/staff/dashboard') {
    return { page: 'staff-dashboard' };
  }
  if (pathname === '/staff/orders') return { page: 'staff-orders' };
  if (pathname === '/staff/orders/new') return { page: 'staff-order-new' };
  if (pathname.startsWith('/staff/orders/')) {
    let orderId = pathname.slice('/staff/orders/'.length);
    try {
      orderId = decodeURIComponent(orderId);
    } catch {
      orderId = '';
    }
    return { page: 'staff-order-details', orderId };
  }
  if (pathname.startsWith('/staff/')) return { page: 'staff-dashboard' };

  if (
    (pathname === '/' || pathname === '/admin' || pathname === '/admin/dashboard')
    && (hash === '#orders' || hash === '#attention-orders' || hash === '#recent-activity')
  ) {
    return { page: pageFromHash(hash), trackingNumber: null };
  }

  if (pathname === '/' || pathname === '/admin' || pathname === '/admin/dashboard') {
    return { page: 'dashboard', trackingNumber: null };
  }
  if (pathname === '/admin/orders') return { page: 'orders', trackingNumber: null };
  if (pathname === '/admin/payments') return { page: 'payments' };
  if (pathname === '/admin/reports') return { page: 'reports' };
  if (pathname === '/admin/staff') return { page: 'staff' };
  if (pathname === '/admin/settings') return { page: 'settings' };
  if (pathname === '/admin/services') return { page: 'services' };
  if (pathname === '/admin/services/new') {
    return { page: 'service-form', mode: 'create', serviceId: null };
  }
  if (
    pathname.startsWith('/admin/services/')
    && pathname.endsWith('/edit')
  ) {
    let serviceId = pathname.slice(
      '/admin/services/'.length,
      -'/edit'.length,
    );
    try {
      serviceId = decodeURIComponent(serviceId);
    } catch {
      serviceId = '';
    }
    return { page: 'service-form', mode: 'edit', serviceId };
  }
  if (pathname === '/admin/customers') {
    return { page: 'customers', trackingNumber: null };
  }
  if (pathname === '/admin/customers/new') {
    return { page: 'customer-form', mode: 'create', customerId: null };
  }
  if (pathname.startsWith('/admin/customers/')) {
    const customerPath = pathname.slice('/admin/customers/'.length);
    const isEditing = customerPath.endsWith('/edit');
    let customerId = isEditing
      ? customerPath.slice(0, -'/edit'.length)
      : customerPath;
    try {
      customerId = decodeURIComponent(customerId);
    } catch {
      customerId = '';
    }
    if (isEditing) {
      return { page: 'customer-form', mode: 'edit', customerId };
    }
    return { page: 'customer-details', customerId };
  }

  if (pathname === '/admin/attention-orders') {
    return { page: 'attention-orders', trackingNumber: null };
  }

  if (pathname === '/admin/recent-activity') {
    return { page: 'recent-activity', trackingNumber: null };
  }

  if (pathname === '/track') {
    return { page: 'tracking', trackingNumber: null };
  }

  if (pathname.startsWith('/track/')) {
    let trackingNumber = pathname.slice('/track/'.length);
    try {
      trackingNumber = decodeURIComponent(trackingNumber);
    } catch {
      trackingNumber = '';
    }
    return { page: 'tracking', trackingNumber };
  }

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
