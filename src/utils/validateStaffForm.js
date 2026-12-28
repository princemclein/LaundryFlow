export function validateStaffForm({ name, email }) {
  const errors = {};

  if (typeof name !== 'string' || !name.trim()) {
    errors.name = 'Full name is required.';
  } else if (name.trim().length > 150) {
    errors.name = 'Use 150 characters or fewer.';
  }

  if (typeof email !== 'string' || !email.trim()) {
    errors.email = 'Email address is required.';
  } else if (email.trim().length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  return errors;
}
