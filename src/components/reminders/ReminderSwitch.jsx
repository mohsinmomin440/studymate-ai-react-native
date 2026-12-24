import { useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { askToNotify, canNotify } from '@/lib/reminders';
import Button from '@/components/ui/Button';
import SwitchRow from '@/components/ui/SwitchRow';

// "Remind me" in the task and exam forms.
export default function ReminderSwitch({ note, value, onChange }) {
  const [blocked, setBlocked] = useState(false);

  // The switch can already be on, but the student may have turned notifications off.
  useEffect(() => {
    if (value) canNotify().then((allowed) => setBlocked(!allowed));
  }, [value]);

  async function change(on) {
    onChange(on);
    if (on) setBlocked(!(await askToNotify()));
  }

  return (
    <>
      <SwitchRow title="Remind me" note={note} value={value} onChange={change} />
      {value && blocked && (
        <Button
          title="Allow notifications in phone settings"
          type="link"
          onPress={() => Linking.openSettings()}
        />
      )}
    </>
  );
}

// Asks for the notification permission before saving something with a reminder.
export function saveWithReminder(save) {
  return async (values) => {
    if (values.reminder_enabled) await askToNotify();
    return save(values);
  };
}
