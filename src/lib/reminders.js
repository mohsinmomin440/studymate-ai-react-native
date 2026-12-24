import * as Notifications from 'expo-notifications';

// Notifications made by the phone itself. No server is needed.
// (reminders.web.js is used in a browser.)

const CHANNEL = 'reminders';
const FOCUS_ID = 'focus';

// Show them also while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function canNotify() {
  return (await Notifications.getPermissionsAsync()).granted;
}

// Android shows its question only the first times. Returns true when notifications are allowed.
export async function askToNotify() {
  // Android needs the channel before the question.
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Study reminders',
    importance: Notifications.AndroidImportance.HIGH,
  });
  if (await canNotify()) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

function schedule({ id, title, body, at }) {
  return Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title, body, sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
  });
}

// Replaces all task and exam reminders on this phone. list comes from reminderList() in study/reminders.js.
async function replaceReminders(list) {
  const old = await Notifications.getAllScheduledNotificationsAsync();
  for (const { identifier } of old) {
    if (identifier !== FOCUS_ID) await Notifications.cancelScheduledNotificationAsync(identifier);
  }
  if (!(await canNotify())) return;
  for (const item of list) await schedule(item);
}

// One change at a time, so an old list never wins over a newer one.
let lastChange = Promise.resolve();

export function syncReminders(list) {
  lastChange = lastChange.then(() => replaceReminders(list)).catch(console.warn);
  return lastChange;
}

// The alarm at the end of a focus or break time. endsAt null: no alarm.
let lastAlarm = Promise.resolve();

export function setFocusAlarm(phase, endsAt) {
  lastAlarm = lastAlarm
    .then(async () => {
      await Notifications.cancelScheduledNotificationAsync(FOCUS_ID);
      if (!endsAt || endsAt <= Date.now() || !(await canNotify())) return;
      await schedule({
        id: FOCUS_ID,
        title: phase === 'study' ? 'Focus time is over' : 'Break is over',
        body: phase === 'study' ? 'Well done. Take a 5 minute break.' : 'Ready for the next focus?',
        at: new Date(endsAt),
      });
    })
    .catch(console.warn);
  return lastAlarm;
}
