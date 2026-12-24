import { useState } from 'react';
import { deleteTask, saveTask } from '@/api/tasks';
import { useSave, useSubjects } from '@/lib/queries';
import { endOfDay } from '@/lib/study/dates';
import Button from '@/components/ui/Button';
import Chips from '@/components/ui/Chips';
import DateField from '@/components/ui/DateField';
import DeleteButton from '@/components/ui/DeleteButton';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import ReminderSwitch, { saveWithReminder } from '@/components/reminders/ReminderSwitch';
import Sheet from '@/components/ui/Sheet';

const PRIORITIES = [
  { value: 'low', title: 'Low' },
  { value: 'medium', title: 'Medium' },
  { value: 'high', title: 'High' },
];
const REPEATS = [
  { value: 'none', title: 'Never' },
  { value: 'daily', title: 'Daily' },
  { value: 'weekly', title: 'Weekly' },
];

// Add a task, or edit the given one. A new task is for today.
export default function TaskSheet({ task, onClose }) {
  const subjects = useSubjects();

  const [title, setTitle] = useState(task?.title ?? '');
  const [subjectId, setSubjectId] = useState(task?.subject_id ?? null);
  const [priority, setPriority] = useState(task?.priority ?? 'medium');
  const [repeat, setRepeat] = useState(task?.recurrence_rule ?? 'none');
  const [due, setDue] = useState(() => {
    if (!task) return endOfDay();
    return task.due_at ? new Date(task.due_at) : null;
  });
  const [remind, setRemind] = useState(task?.reminder_enabled ?? false);
  const [errors, setErrors] = useState({});

  const save = useSave(saveWithReminder(saveTask), ['tasks'], onClose);
  const remove = useSave(deleteTask, ['tasks'], onClose);

  function check() {
    const found = {
      title: title.trim() ? '' : 'Write a task name.',
      due: repeat !== 'none' && !due ? 'A repeating task needs a date.' : '',
    };
    setErrors(found);
    if (found.title || found.due) return;

    save.mutate({
      id: task?.id,
      title: title.trim(),
      subject_id: subjectId,
      priority,
      recurrence_rule: repeat,
      reminder_enabled: remind && !!due,
      due_at: due ? due.toISOString() : null,
    });
  }

  const subjectOptions = [
    { value: null, title: 'None' },
    ...(subjects.data ?? []).map((subject) => ({ value: subject.id, title: subject.name })),
  ];

  return (
    <Sheet title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      <Input
        label="Task name"
        placeholder="Example: Revise joins"
        value={title}
        onChangeText={setTitle}
        error={errors.title}
        maxLength={220}
      />
      <DateField label="Due" value={due} onChange={setDue} error={errors.due} />
      {due && <Button title="Remove date" type="link" onPress={() => setDue(null)} />}
      <Chips label="Subject" options={subjectOptions} value={subjectId} onChange={setSubjectId} />
      <Chips label="Priority" options={PRIORITIES} value={priority} onChange={setPriority} />
      <Chips label="Repeat" options={REPEATS} value={repeat} onChange={setRepeat} />
      {due && (
        <ReminderSwitch note="30 minutes before, or at 6 PM when no time is chosen" value={remind} onChange={setRemind} />
      )}

      <ErrorText error={save.error ?? remove.error} />
      <Button title="Save task" onPress={check} loading={save.isPending} />
      {task && (
        <DeleteButton
          title="Delete task"
          question="Delete this task?"
          onDelete={() => remove.mutate(task.id)}
          loading={remove.isPending}
        />
      )}
    </Sheet>
  );
}
