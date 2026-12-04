import { setTaskDone } from '@/api/tasks';
import { useSave } from '@/lib/queries';
import { dateText } from '@/lib/study/dates';
import { isLate } from '@/lib/study/tasks';
import { useTheme } from '@/context/settings';
import CheckRow from '@/components/ui/CheckRow';
import ErrorText from '@/components/ui/ErrorText';

export default function TaskRow({ task, onEdit }) {
  const { colors } = useTheme();
  const toggle = useSave(() => setTaskDone(task, !task.is_completed), ['tasks']);
  const late = isLate(task);

  const note = [
    late ? `Late, ${dateText(task.due_at)}` : dateText(task.due_at),
    task.subjects?.name,
    task.priority === 'high' && 'High priority',
    task.recurrence_rule !== 'none' && `Repeats ${task.recurrence_rule}`,
  ];

  return (
    <>
      <CheckRow
        title={task.title}
        note={note.filter(Boolean).join('  ·  ')}
        noteColor={late ? colors.danger : colors.muted}
        // While saving, already show the new tick.
        done={toggle.isPending ? !task.is_completed : task.is_completed}
        busy={toggle.isPending}
        onToggle={() => toggle.mutate()}
        onEdit={onEdit}
      />
      <ErrorText error={toggle.error} />
    </>
  );
}
