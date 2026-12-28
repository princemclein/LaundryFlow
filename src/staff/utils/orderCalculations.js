export function calculateLineTotal(price, quantity) {
  const cents = Math.round(Number(price) * 100);
  const units = Math.round(Number(quantity) * 1000);
  if (!Number.isFinite(cents * units)) return 0;
  return Math.round(cents * units / 1000) / 100;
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
  if (!['string', 'number'].includes(typeof quantity) || !/^(?:\d+|\d*\.\d{1,3})$/.test(quantity)) return false;
  const value = Number(quantity);
  if (!Number.isFinite(value) || value <= 0 || value >= 10000000) return false;
  if (/piece|load/i.test(pricingUnit)) return Number.isInteger(value);
  return true;
}
