export function validateCustomerForm({ name = '', phoneNumber = '' }) {
  const errors = {};
  const normalizedPhone = phoneNumber.trim().replace(/[\s()-]/g, '');

  if (!name.trim()) {
    errors.name = 'Customer name is required.';
  }

  if (!normalizedPhone) {
    errors.phoneNumber = 'Phone number is required.';
  } else if (!/^(09\d{9}|\+639\d{9})$/.test(normalizedPhone)) {
    errors.phoneNumber = 'Enter a valid Philippine phone number.';
  }

  return errors;
}
