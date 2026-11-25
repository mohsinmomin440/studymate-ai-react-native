import { useEffect } from 'react';
import { useExams, useTasks } from '@/lib/queries';
import { syncReminders } from '@/lib/reminders';
import { reminderList } from '@/lib/study/reminders';

// Shows nothing. When tasks or exams change, it puts the new reminders on the phone.
export default function Reminders() {
  const tasks = useTasks().data;
  const exams = useExams().data;

  useEffect(() => {
    if (tasks && exams) syncReminders(reminderList(tasks, exams));
  }, [tasks, exams]);

  // After logout the reminders of this student are removed.
  useEffect(() => () => syncReminders([]), []);

  return null;
}
