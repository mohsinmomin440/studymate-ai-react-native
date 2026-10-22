import { isRunningInExpoGo } from 'expo';
import * as WebBrowser from 'expo-web-browser';
import { readLoginUrl } from '@/lib/loginUrl';
import { supabase } from '@/lib/supabase';

// The browser comes back to the app with this link. It is also saved in the Supabase dashboard.
const CALLBACK_URL = 'com.studymate.rn://login-callback';

export async function logIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
}

// Returns true when the student must first confirm the email with a code.
export async function signUp(name, email, password) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: name.trim() } },
  });
  if (error) throw error;
  return !data.session;
}

export async function logInAsGuest() {
  const { error } = await supabase.auth.signInAnonymously({
    options: { data: { full_name: 'Guest' } },
  });
  if (error) throw error;
}

// provider: 'google' or 'github'. Returns false when the student closed the browser.
export function logInWith(provider) {
  return openProvider((options) => supabase.auth.signInWithOAuth({ provider, options }));
}

// Adds Google or GitHub to the guest account. The student keeps the same id and data.
export function linkProvider(provider) {
  return openProvider((options) => supabase.auth.linkIdentity({ provider, options }));
}

async function openProvider(getPage) {
  if (isRunningInExpoGo()) {
    throw new Error('Google and GitHub work only in the installed app, not in Expo Go.');
  }
  const { data, error } = await getPage({ redirectTo: CALLBACK_URL, skipBrowserRedirect: true });
  if (error) throw error;

  const result = await WebBrowser.openAuthSessionAsync(data.url, CALLBACK_URL);
  if (result.type !== 'success') return false;

  const { error: loginError } = await supabase.auth.setSession(readLoginUrl(result.url));
  if (loginError) throw loginError;
  return true;
}

// Adds an email to the guest account. Returns true when the student must first enter a code.
export async function addEmail(email) {
  const { data, error } = await supabase.auth.updateUser({ email: email.trim() });
  if (error) throw error;
  return data.user.email !== email.trim().toLowerCase();
}

// Last step after addEmail. Now the guest account is a full account.
export async function finishEmail(password) {
  await changePassword(password);
  const { error } = await supabase.auth.refreshSession();
  if (error) throw error;
}

// Emails a 6-digit code. newUsers: also create an account if there is none.
export async function sendCode(email, newUsers) {
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: { shouldCreateUser: newUsers },
  });
  if (error) throw error;
}

// type 'email' logs in, 'email_change' confirms the new email of a guest.
export async function verifyCode(email, code, type = 'email') {
  const { error } = await supabase.auth.verifyOtp({
    email: email.trim(),
    token: code.trim(),
    type,
  });
  if (error) throw error;
}

export async function changePassword(password) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

// Logs out on this phone only. Other phones stay logged in.
export async function logOut() {
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw error;
}

export async function getUserId() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error('Please log in again.');
  return data.session.user.id;
}
