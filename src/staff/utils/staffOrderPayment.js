function parseAmount(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? value : null;
  }
  if (typeof value !== 'string') return null;

  const normalized = value.trim().replace(/^(?:P|₱)\s*/i, '').replace(/[,\s]/g, '');
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;
  return Number(normalized);
}

export function roundAmount(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function parseStaffPaymentAmount(value) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value <= 0) return null;
    const rounded = roundAmount(value);
    return rounded === value && rounded > 0 ? rounded : null;
  }

  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(trimmed)) return null;

  const parsed = roundAmount(Number(trimmed));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function getStaffPaymentSummary(order) {
  const totalAmount = parseAmount(order.totalAmountValue ?? order.totalAmount);
  let previouslyPaid = parseAmount(order.amountPaidValue ?? order.amountPaid);

  if (order.amountPaidValue == null && order.amountPaid == null && Array.isArray(order.paymentRecords)) {
    const amounts = order.paymentRecords.map((payment) => parseAmount(payment.amount));
    previouslyPaid = amounts.some((amount) => amount === null)
      ? null
      : roundAmount(amounts.reduce((sum, amount) => sum + amount, 0));
  }

  const remainingBalance = totalAmount !== null && previouslyPaid !== null
    ? roundAmount(Math.max(totalAmount - previouslyPaid, 0))
    : parseAmount(order.outstandingBalance);
  const paymentStatus = previouslyPaid !== null && remainingBalance !== null
    ? remainingBalance === 0 && previouslyPaid > 0
      ? 'Paid'
      : previouslyPaid > 0
        ? 'Partially Paid'
        : 'Unpaid'
    : order.paymentStatus ?? null;

  return {
    totalAmount,
    previouslyPaid,
    remainingBalance,
    paymentStatus,
  };
}

export function recordStaffPayment(order, { amount, method, paidAt }) {
  if (!order || order.orderStatus === 'Cancelled') {
    return null;
  }

  const summary = getStaffPaymentSummary(order);
  const paymentAmount = parseStaffPaymentAmount(amount);
  if (
    paymentAmount === null
    || summary.totalAmount === null
    || summary.previouslyPaid === null
    || summary.remainingBalance === null
    || paymentAmount > summary.remainingBalance
  ) {
    return null;
  }

  const previouslyPaid = roundAmount(summary.previouslyPaid + paymentAmount);
  const remainingBalance = roundAmount(Math.max(summary.totalAmount - previouslyPaid, 0));

  return {
    ...order,
    amountPaidValue: previouslyPaid,
    outstandingBalance: remainingBalance,
    paymentStatus: remainingBalance === 0 ? 'Paid' : 'Partially Paid',
    paymentRecords: [
      ...(Array.isArray(order.paymentRecords) ? order.paymentRecords : []),
      { amount: paymentAmount, method, paidAt },
    ],
  };
}
