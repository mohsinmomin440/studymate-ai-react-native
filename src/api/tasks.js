import { nextDueDate } from '@/lib/study/tasks';
import { supabase } from '@/lib/supabase';
import { getUserId } from '@/api/auth';

export async function getTasks() {
  const { data, error } = await supabase
    .from('tasks')
    .select('id, title, subject_id, priority, due_at, is_completed, recurrence_rule, reminder_enabled, subjects(name)')
    .is('deleted_at', null)
    .order('due_at');
  if (error) throw error;
  return data;
}

// Adds a new task, or updates it when it has an id.
export async function saveTask({ id, ...values }) {
  const table = supabase.from('tasks');
  const { error } = id
    ? await table.update(values).eq('id', id)
    : await table.insert({ ...values, user_id: await getUserId() });
  if (error) throw error;
}

// Saves many tasks: a task with an id gets its new date, the others are added.
export async function saveTasks(tasks) {
  const old = tasks.filter((task) => task.id);
  const added = tasks.filter((task) => !task.id);

  const results = await Promise.all(
    old.map(({ id, due_at }) => supabase.from('tasks').update({ due_at }).eq('id', id))
  );
  const failed = results.find((result) => result.error);
  if (failed) throw failed.error;

  // Add the new ones last and all at once, so trying again after an error makes no copies.
  if (added.length === 0) return;
  const userId = await getUserId();
  const { error } = await supabase
    .from('tasks')
    .insert(added.map(({ title, subject_id, due_at }) => ({ title, subject_id, due_at, user_id: userId })));
  if (error) throw error;
}

// Ticks a task on or off. Finishing a repeating task also creates the next one.
export async function setTaskDone(task, done) {
  const repeats = done && task.recurrence_rule !== 'none' && task.due_at;

  const { error } = await supabase
    .from('tasks')
    .update({
      is_completed: done,
      completed_at: done ? new Date().toISOString() : null,
      // The repeat moves to the next task, so ticking twice never makes two copies.
      ...(repeats && { recurrence_rule: 'none' }),
    })
    .eq('id', task.id);
  if (error) throw error;

  if (repeats) {
    await saveTask({
      title: task.title,
      subject_id: task.subject_id,
      priority: task.priority,
      recurrence_rule: task.recurrence_rule,
      reminder_enabled: task.reminder_enabled,
      due_at: nextDueDate(task.due_at, task.recurrence_rule).toISOString(),
    });
  }
}

export async function deleteTask(id) {
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw error;
}
