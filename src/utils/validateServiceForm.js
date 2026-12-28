export const pricingUnits = {
  per_kg: 'Per kilogram',
  per_piece: 'Per piece',
  per_load: 'Per load',
};

export function validateServiceForm({
  name = '',
  description = '',
  pricingUnit = '',
  price = '',
  isAvailable = true,
}) {
  const errors = {};

  if (typeof name !== 'string' || !name.trim()) {
    errors.name = 'Service name is required.';
  } else if (name.trim().length > 100) {
    errors.name = 'Service name must be 100 characters or fewer.';
  }
  if (typeof description !== 'string' || !description.trim()) {
    errors.description = 'Description is required.';
  }
  if (!Object.values(pricingUnits).includes(pricingUnit)) {
    errors.pricingUnit = pricingUnit ? 'Choose a valid pricing unit.' : 'Pricing unit is required.';
  }
  if (typeof isAvailable !== 'boolean') errors.isAvailable = 'Choose available or unavailable.';

  const amount = typeof price === 'string' || typeof price === 'number' ? String(price).trim() : '';
  if (!amount) {
    errors.price = 'Price is required.';
  } else if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    errors.price = 'Price must be greater than zero.';
  } else if (!/^\d*(?:\.\d{1,2})?$/.test(amount) || Number(amount) > 99999999.99) {
    errors.price = 'Enter a price up to 99,999,999.99 with at most two decimal places.';
  }

  return errors;
}
