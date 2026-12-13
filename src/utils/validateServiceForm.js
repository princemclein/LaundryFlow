export function validateServiceForm({
  name = '',
  description = '',
  pricingUnit = '',
  price = '',
}) {
  const errors = {};

  if (!name.trim()) errors.name = 'Service name is required.';
  if (!description.trim()) errors.description = 'Description is required.';
  if (!pricingUnit.trim()) errors.pricingUnit = 'Pricing unit is required.';

  if (String(price).trim() === '') {
    errors.price = 'Price is required.';
  } else if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
    errors.price = 'Price must be greater than zero.';
  }

  return errors;
}
