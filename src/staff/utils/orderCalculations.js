export function calculateLineTotal(price, quantity) {
  const total = Number(price) * Number(quantity);
  if (!Number.isFinite(total)) return 0;
  return Math.round((total + Number.EPSILON) * 100) / 100;
}

export function calculateOrderTotal(items) {
  const totalInCents = items.reduce(
    (total, item) => total + Math.round(calculateLineTotal(
      item.service.price,
      item.quantity,
    ) * 100),
    0,
  );
  return totalInCents / 100;
}

export function isValidOrderQuantity(quantity, pricingUnit) {
  const value = Number(quantity);
  if (!Number.isFinite(value) || value <= 0) return false;
  if (/piece|load/i.test(pricingUnit)) return Number.isInteger(value);
  return true;
}
