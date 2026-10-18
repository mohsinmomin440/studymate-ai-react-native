import {
  authenticateAsync,
  getEnrolledLevelAsync,
  SecurityLevel,
} from 'expo-local-authentication';

// True when the phone has a fingerprint, face, PIN or pattern.
export async function hasScreenLock() {
  return (await getEnrolledLevelAsync()) !== SecurityLevel.NONE;
}

// Asks for the fingerprint, or the phone PIN. Returns true when it is correct.
export async function unlock(message = 'Unlock StudyMate AI') {
  // The student removed the screen lock of the phone, so there is nothing to ask.
  if (!(await hasScreenLock())) return true;
  return (await authenticateAsync({ promptMessage: message })).success;
}
