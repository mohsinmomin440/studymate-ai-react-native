import { supabase } from '@/lib/supabase';
import { getUserId } from '@/api/auth';

// All exams, nearest date first.
export async function getExams() {
  const { data, error } = await supabase
    .from('exams')
    .select('id, title, subject_id, subject_name, exam_at, location, reminder_enabled')
    .is('deleted_at', null)
    .order('exam_at');
  if (error) throw error;
  return data;
}

// Adds a new exam, or updates it when it has an id.
export async function saveExam({ id, ...values }) {
  const table = supabase.from('exams');
  const { error } = id
    ? await table.update(values).eq('id', id)
    : await table.insert({ ...values, user_id: await getUserId() });
  if (error) throw error;
}

export async function deleteExam(id) {
  const { error } = await supabase.from('exams').delete().eq('id', id);
  if (error) throw error;
}
