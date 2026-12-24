// Google and GitHub send the student back with a link like
//   com.studymate.rn://login-callback#access_token=...&refresh_token=...
// or, when it fails, with error_code and error_description. This reads both.
export function readLoginUrl(url) {
  const values = new URLSearchParams(url.split(/[?#]/).slice(1).join('&'));

  const access_token = values.get('access_token');
  const refresh_token = values.get('refresh_token');
  if (access_token && refresh_token) return { access_token, refresh_token };

  const error = new Error(values.get('error_description') ?? 'Login did not finish. Try again.');
  error.code = values.get('error_code');
  throw error;
}
