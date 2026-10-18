import * as Haptics from 'expo-haptics';

// Small vibrations. They are only an extra, so a phone without them shows no error.

const ignore = () => {};

// A light touch, for buttons and tabs.
export function touch() {
  if (process.env.EXPO_OS === 'android') {
    Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Virtual_Key).catch(ignore);
  } else {
    Haptics.selectionAsync().catch(ignore);
  }
}

// Something is finished, like a chapter or a task.
export function success() {
  if (process.env.EXPO_OS === 'android') {
    Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm).catch(ignore);
  } else {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore);
  }
}
