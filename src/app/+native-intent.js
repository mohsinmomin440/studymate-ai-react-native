// The login link from the browser is read in api/auth.js. It is not a screen,
// so Expo Router must not try to open it.
export function redirectSystemPath({ path, initial }) {
  if (path.includes('login-callback')) return initial ? '/' : null;
  return path;
}
