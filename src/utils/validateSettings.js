export function validateBusinessInfo({
  shopName = '',
  contactNumber = '',
  businessEmail = '',
  businessAddress = '',
}) {
  const errors = {};

  if (!shopName.trim()) errors.shopName = 'Laundry shop name is required.';
  if (!contactNumber.trim()) errors.contactNumber = 'Contact number is required.';
  if (!businessEmail.trim()) {
    errors.businessEmail = 'Business email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(businessEmail.trim())) {
    errors.businessEmail = 'Enter a valid email address.';
  }
  if (!businessAddress.trim()) errors.businessAddress = 'Business address is required.';

  return errors;
}

export function validateOperatingHours(hours) {
  const errors = {};

  Object.entries(hours).forEach(([day, schedule]) => {
    if (!schedule.enabled) return;

    const dayErrors = {};
    if (!schedule.openingTime) {
      dayErrors.openingTime = 'Opening time is required.';
    }
    if (!schedule.closingTime) {
      dayErrors.closingTime = 'Closing time is required.';
    } else if (
      schedule.openingTime
      && schedule.closingTime <= schedule.openingTime
    ) {
      dayErrors.closingTime = 'Closing time must be later than opening time.';
    }
    if (Object.keys(dayErrors).length > 0) errors[day] = dayErrors;
  });

  return errors;
}
