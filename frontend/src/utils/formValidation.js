/**
 * Returns today's local date in YYYY-MM-DD format for date input max bounds.
 */
export function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats a US phone input into (XXX) XXX-XXXX while typing.
 */
export function formatUsPhone(raw) {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10);

  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export function validatePhone(value) {
  const trimmed = value.trim();
  if (!trimmed) return 'Please enter your phone number.';

  let digits = trimmed.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) {
    digits = digits.slice(1);
  }

  if (digits.length !== 10) {
    return 'Please enter a valid 10-digit phone number.';
  }
  if (/^(\d)\1{9}$/.test(digits) || digits === '1234567890') {
    return 'Please enter a valid, reachable phone number.';
  }
  return '';
}

export function validateEmail(value) {
  const trimmed = value.trim();
  if (!trimmed) return 'Please enter your email address.';
  if (
    trimmed.includes('..') ||
    !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmed)
  ) {
    return 'Please enter a valid email address (e.g. name@example.com).';
  }
  return '';
}

export function validateAccidentDate(value) {
  if (!value) return 'Please select the date of your accident or injury.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return 'Please enter a valid date.';
  }

  const [y, m, d] = value.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  if (
    parsed.getFullYear() !== y ||
    parsed.getMonth() !== m - 1 ||
    parsed.getDate() !== d
  ) {
    return 'Please enter a valid calendar date.';
  }

  const todayStr = getTodayIsoDate();
  if (value > todayStr) {
    return 'Injury date cannot be in the future.';
  }
  if (y < 1920) {
    return 'Please enter a valid injury date.';
  }
  return '';
}

export function validateAppointmentField(field, value, requireMessage = false) {
  switch (field) {
    case 'name':
      if (!value.trim()) return 'Please enter your full name.';
      if (value.trim().length < 2) return 'Name must be at least 2 characters.';
      return '';
    case 'phone':
      return validatePhone(value);
    case 'email':
      return validateEmail(value);
    case 'accidentDate':
      return validateAccidentDate(value);
    case 'zipCode':
      if (!value.trim()) return 'Please enter your ZIP code.';
      if (!/^\d{5,6}(-\d{4})?$/.test(value.trim())) {
        return 'Please enter a valid 5 or 6-digit ZIP code.';
      }
      return '';
    case 'hasAttorney':
      return value ? '' : 'Please select Yes or No.';
    case 'message':
      if (requireMessage && !value.trim()) {
        return 'Please briefly describe your injury or inquiry.';
      }
      return '';
    default:
      return '';
  }
}

export function validateAppointmentForm(values, requireMessage = false) {
  const fields = ['name', 'phone', 'email', 'accidentDate', 'zipCode', 'hasAttorney', 'message'];
  const errors = {};
  for (const field of fields) {
    const err = validateAppointmentField(field, values[field] ?? '', requireMessage);
    if (err) errors[field] = err;
  }
  return errors;
}
