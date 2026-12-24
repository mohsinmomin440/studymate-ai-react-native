// Turns an error into a short message the student can understand.

const MESSAGES = {
  invalid_credentials: 'Wrong email or password.',
  user_already_exists: 'This email already has an account. Log in instead.',
  email_exists: 'This email already has an account. Log in instead.',
  email_address_invalid: 'This email address is not valid.',
  identity_already_exists: 'This account is already used in StudyMate AI. Log out and log in with it.',
  manual_linking_disabled: 'Saving a guest account is turned off.',
  provider_disabled: 'This login is turned off.',
  otp_expired: 'This code is wrong or too old. Ask for a new one.',
  otp_disabled: 'No account found with this email.',
  weak_password: 'Use a stronger password.',
  same_password: 'The new password must be different from the old one.',
  over_email_send_rate_limit: 'Too many emails sent. Wait some time and try again.',
  over_request_rate_limit: 'Too many tries. Wait a minute and try again.',
  anonymous_provider_disabled: 'Guest login is turned off.',
  insufficient_text: 'This note has too little text.',
  no_document_content: 'This note has too little text.',
  forbidden: 'Note not found.',
};

export function friendlyError(error) {
  if (!error) return '';
  if (MESSAGES[error.code]) return MESSAGES[error.code];

  const message = error.message ?? '';
  if (/network|fetch/i.test(message)) {
    return 'No internet. Check your connection and try again.';
  }
  return message || 'Something went wrong. Try again.';
}
