// Form checks. Each one returns an error message, or '' when the value is fine.

export function emailError(email) {
  return /^\S+@\S+\.\S+$/.test(email.trim()) ? '' : 'Enter a valid email.';
}

export function newPasswordError(password) {
  if (password.length < 8) return 'Use at least 8 characters.';
  if (!/[a-z]/i.test(password) || !/\d/.test(password)) return 'Use both letters and numbers.';
  return '';
}

// A whole number between min and max.
export function numberError(value, min, max) {
  const number = Number(value);
  const valid = value !== '' && Number.isInteger(number) && number >= min && number <= max;
  return valid ? '' : `Enter a number from ${min} to ${max}.`;
}
