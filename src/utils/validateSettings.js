export const daysOfWeek = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
];

const isFilled = (value) => typeof value === 'string' && Boolean(value.trim());
const isTime = (value) => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export function validateBusinessInfo({
  shopName = '',
  contactNumber = '',
  businessEmail = '',
  businessAddress = '',
  pickupInstructions = '',
}) {
  const errors = {};

  if (!isFilled(shopName)) errors.shopName = 'Laundry shop name is required.';
  if (!isFilled(contactNumber)) errors.contactNumber = 'Contact number is required.';
  if (!isFilled(businessEmail)) {
    errors.businessEmail = 'Business email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(businessEmail.trim())) {
    errors.businessEmail = 'Enter a valid email address.';
  }
  if (!isFilled(businessAddress)) errors.businessAddress = 'Business address is required.';
  if (typeof pickupInstructions !== 'string') errors.pickupInstructions = 'Use plain text.';

  return errors;
}

export function validateOperatingHours(hours) {
  const errors = {};

  Object.entries(hours).forEach(([day, schedule]) => {
    if (!daysOfWeek.includes(day) || typeof schedule?.enabled !== 'boolean') {
      errors.schedule = 'Use valid weekdays and open or closed settings.';
      return;
    }
    if (!schedule.enabled) return;

    const dayErrors = {};
    if (!isTime(schedule.openingTime)) {
      dayErrors.openingTime = 'Opening time is required.';
    }
    if (!isTime(schedule.closingTime)) {
      dayErrors.closingTime = 'Closing time is required.';
    } else if (
      isTime(schedule.openingTime)
      && schedule.closingTime <= schedule.openingTime
    ) {
      dayErrors.closingTime = 'Closing time must be later than opening time.';
    }
    if (Object.keys(dayErrors).length > 0) errors[day] = dayErrors;
  });

  return errors;
}
