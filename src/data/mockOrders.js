export const mockOrders = [
  {
    trackingNumber: 'LF-2026-001',
    customerId: 'customer-001',
    customer: 'Maria Santos',
    dateReceived: 'Dec 12, 2026',
    receivedAt: '2026-12-12',
    totalAmount: 'P1,250.00',
    totalAmountValue: 1250,
    amountPaid: 'P1,250.00',
    outstandingBalance: 'P0.00',
    paymentStatus: 'Paid',
    orderStatus: 'Ready for Pickup',
    phoneNumber: '0917 555 0142',
    estimatedCompletion: 'Dec 13, 2026',
    actualPickupDate: null,
    paymentRecords: [
      { amount: 1250, method: 'Cash', reference: 'RCPT-001', paidAt: '2026-12-12T09:15:00' },
    ],
    services: [
      { name: 'Wash and Fold', pricingUnit: 'Kilogram', quantity: '6 kg', unitPrice: 'P120.00', subtotal: 'P720.00' },
      { name: 'Dry Cleaning', pricingUnit: 'Piece', quantity: '3 pcs', unitPrice: 'P176.67', subtotal: 'P530.00' },
    ],
  },
  {
    trackingNumber: 'LF-2026-002',
    customerId: 'customer-002',
    customer: 'Carlos Reyes',
    dateReceived: 'Dec 12, 2026',
    receivedAt: '2026-12-12',
    totalAmount: 'P850.00',
    totalAmountValue: 850,
    amountPaid: 'P500.00',
    outstandingBalance: 'P350.00',
    paymentStatus: 'Partially Paid',
    orderStatus: 'Washing',
    phoneNumber: '0918 246 8013',
    estimatedCompletion: 'Dec 14, 2026',
    actualPickupDate: null,
    paymentRecords: [
      { amount: 500, method: 'GCash', reference: 'GCASH-25011201', paidAt: '2026-12-12T10:05:00' },
    ],
    services: [
      { name: 'Wash and Dry', pricingUnit: 'Load', quantity: '1 load', unitPrice: 'P850.00', subtotal: 'P850.00' },
    ],
  },
  {
    trackingNumber: 'LF-2026-003',
    customerId: 'customer-003',
    customer: 'Angela Cruz',
    dateReceived: 'Dec 11, 2026',
    receivedAt: '2026-12-11',
    totalAmount: 'P620.00',
    totalAmountValue: 620,
    amountPaid: 'P0.00',
    outstandingBalance: 'P620.00',
    paymentStatus: 'Unpaid',
    orderStatus: 'Received',
    phoneNumber: '0927 123 4567',
    estimatedCompletion: 'Dec 13, 2026',
    actualPickupDate: null,
    paymentRecords: [],
    services: [
      { name: 'Wash and Fold', pricingUnit: 'Kilogram', quantity: '5 kg', unitPrice: 'P124.00', subtotal: 'P620.00' },
    ],
  },
  {
    trackingNumber: 'LF-2026-004',
    customer: 'Miguel Torres',
    dateReceived: 'Dec 11, 2026',
    receivedAt: '2026-12-11',
    totalAmount: 'P1,480.00',
    totalAmountValue: 1480,
    amountPaid: 'P1,480.00',
    outstandingBalance: 'P0.00',
    paymentStatus: 'Paid',
    orderStatus: 'Folding and Packaging',
    phoneNumber: '0908 765 4321',
    estimatedCompletion: 'Dec 13, 2026',
    actualPickupDate: null,
    paymentRecords: [
      { amount: 1480, method: 'Bank Transfer', reference: 'BT-1480-004', paidAt: '2026-12-11T14:20:00' },
    ],
    services: [
      { name: 'Wash and Fold', pricingUnit: 'Kilogram', quantity: '8 kg', unitPrice: 'P120.00', subtotal: 'P960.00' },
      { name: 'Dry Cleaning', pricingUnit: 'Piece', quantity: '4 pcs', unitPrice: 'P130.00', subtotal: 'P520.00' },
    ],
  },
  {
    trackingNumber: 'LF-2026-005',
    customer: 'Jennifer Lim',
    dateReceived: 'Dec 10, 2026',
    receivedAt: '2026-12-10',
    totalAmount: 'P950.00',
    totalAmountValue: 950,
    amountPaid: 'P400.00',
    outstandingBalance: 'P550.00',
    paymentStatus: 'Partially Paid',
    orderStatus: 'Drying',
    phoneNumber: '0935 321 7890',
    estimatedCompletion: 'Dec 12, 2026',
    actualPickupDate: null,
    paymentRecords: [
      { amount: 400, method: 'Cash', reference: null, paidAt: '2026-12-10T11:30:00' },
    ],
    services: [
      { name: 'Comforter Cleaning', pricingUnit: 'Piece', quantity: '2 pcs', unitPrice: 'P475.00', subtotal: 'P950.00' },
    ],
  },
  {
    trackingNumber: 'LF-2026-006',
    customer: 'Roberto Garcia',
    dateReceived: 'Dec 9, 2026',
    receivedAt: '2026-12-09',
    totalAmount: 'P720.00',
    totalAmountValue: 720,
    amountPaid: 'P720.00',
    outstandingBalance: 'P0.00',
    paymentStatus: 'Paid',
    orderStatus: 'Released',
    phoneNumber: '0915 987 6543',
    estimatedCompletion: 'Dec 11, 2026',
    actualPickupDate: 'Dec 11, 2026',
    paymentRecords: [
      { amount: 720, method: 'Cash', reference: 'RCPT-006', paidAt: '2026-12-09T15:40:00' },
    ],
    services: [
      { name: 'Wash and Fold', pricingUnit: 'Kilogram', quantity: '6 kg', unitPrice: 'P120.00', subtotal: 'P720.00' },
    ],
  },
  {
    trackingNumber: 'LF-2026-007',
    customer: 'Patricia Mendoza',
    dateReceived: 'Dec 9, 2026',
    receivedAt: '2026-12-09',
    totalAmount: 'P1,100.00',
    totalAmountValue: 1100,
    amountPaid: 'P0.00',
    outstandingBalance: 'P1,100.00',
    paymentStatus: 'Unpaid',
    orderStatus: 'On Hold',
    phoneNumber: '0945 246 1357',
    estimatedCompletion: 'Dec 15, 2026',
    actualPickupDate: null,
    paymentRecords: [],
    services: [
      { name: 'Wash and Dry', pricingUnit: 'Load', quantity: '2 loads', unitPrice: 'P550.00', subtotal: 'P1,100.00' },
    ],
  },
  {
    trackingNumber: 'LF-2026-008',
    customer: 'Daniel Ramos',
    dateReceived: 'Dec 8, 2026',
    receivedAt: '2026-12-08',
    totalAmount: 'P540.00',
    totalAmountValue: 540,
    amountPaid: 'P0.00',
    outstandingBalance: 'P540.00',
    paymentStatus: 'Unpaid',
    orderStatus: 'Cancelled',
    phoneNumber: '0932 864 2097',
    estimatedCompletion: null,
    actualPickupDate: null,
    paymentRecords: [],
    services: [
      { name: 'Wash and Fold', pricingUnit: 'Kilogram', quantity: '4 kg', unitPrice: 'P135.00', subtotal: 'P540.00' },
    ],
  },
];

export function createInitialStatusHistory(order) {
  return [
    {
      previousStatus: null,
      newStatus: order.orderStatus,
      changedAt: `${order.receivedAt}T09:00:00`,
      actor: 'System',
    },
  ];
}

export function calculatePaymentSummary(order) {
  const totalAmount = Number(order.totalAmountValue ?? 0);
  const totalPaid = (order.paymentRecords ?? []).reduce(
    (sum, payment) => sum + Number(payment.amount ?? 0),
    0,
  );
  const outstandingBalance = Math.max(totalAmount - totalPaid, 0);
  const paymentStatus = outstandingBalance === 0 && totalPaid > 0
    ? 'Paid'
    : totalPaid > 0
      ? 'Partially Paid'
      : 'Unpaid';

  return { totalAmount, totalPaid, outstandingBalance, paymentStatus };
}

export function updateOrderStatus(
  orders,
  trackingNumber,
  newStatus,
  changedAt = new Date().toISOString(),
  actor = 'Admin',
) {
  return orders.map((order) => {
    if (order.trackingNumber !== trackingNumber) return order;

    const history = order.statusHistory ?? createInitialStatusHistory(order);
    return {
      ...order,
      orderStatus: newStatus,
      statusHistory: [
        {
          previousStatus: order.orderStatus,
          newStatus,
          changedAt,
          actor,
        },
        ...history,
      ],
    };
  });
}
