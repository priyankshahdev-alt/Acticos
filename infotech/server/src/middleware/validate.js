const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

export function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function isValidOptionalPhone(phone) {
  const cleaned = cleanString(phone);
  if (!cleaned) return true;
  return cleaned.replace(/\D/g, '').length >= 8;
}

export function badRequest(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}
