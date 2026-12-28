export function normalizePhone(phone) {
  return typeof phone === 'string' ? phone.replace(/[\s()-]/g, '').replace(/^\+63/, '0') : '';
}

export function validateCustomerForm({ name = '', phoneNumber = '' }) {
  const errors = {};
  const normalizedPhone = normalizePhone(phoneNumber);

  if (typeof name !== 'string' || !name.trim()) {
    errors.name = 'Customer name is required.';
  } else if (name.trim().length > 150) {
    errors.name = 'Customer name must be 150 characters or fewer.';
  }

  if (!normalizedPhone) {
    errors.phoneNumber = 'Phone number is required.';
  } else if (!/^09\d{9}$/.test(normalizedPhone)) {
    errors.phoneNumber = 'Enter a valid Philippine phone number.';
  }

  return errors;
}
