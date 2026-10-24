import { supabase } from '@/lib/supabase';
import { getUserId } from '@/api/auth';

// All subjects with their chapters.
export async function getSubjects() {
  const { data, error } = await supabase
    .from('subjects')
    .select('id, name, color_hex, icon_name, chapters(id, title, order_index, is_completed)')
    .is('deleted_at', null)
    .is('chapters.deleted_at', null)
    .order('created_at')
    .order('order_index', { referencedTable: 'chapters' });
  if (error) throw error;
  return data;
}

// Adds a new subject, or updates it when it has an id. Returns the id.
export async function saveSubject({ id, ...values }) {
  const table = supabase.from('subjects');
  const query = id
    ? table.update(values).eq('id', id)
    : table.insert({ ...values, owner_id: await getUserId() });
  const { data, error } = await query.select('id').single();
  if (error) throw error;
  return data.id;
}

// Its chapters are deleted too. Tasks, exams and notes stay without a subject.
export async function deleteSubject(id) {
  const { error } = await supabase.from('subjects').delete().eq('id', id);
  if (error) throw error;
}

// Adds many chapters at once, in the given order.
export async function addChapters(subjectId, titles, firstOrder) {
  const ownerId = await getUserId();
  const { error } = await supabase.from('chapters').insert(
    titles.map((title, index) => ({
      subject_id: subjectId,
      owner_id: ownerId,
      title,
      order_index: firstOrder + index,
    }))
  );
  if (error) throw error;
}

export async function addChapter(subjectId, title, orderIndex) {
  const { error } = await supabase.from('chapters').insert({
    subject_id: subjectId,
    owner_id: await getUserId(),
    title: title.trim(),
    order_index: orderIndex,
  });
  if (error) throw error;
}

// values can hold a new title or is_completed.
export async function updateChapter(id, values) {
  const { error } = await supabase.from('chapters').update(values).eq('id', id);
  if (error) throw error;
}

export async function deleteChapter(id) {
  const { error } = await supabase.from('chapters').delete().eq('id', id);
  if (error) throw error;
}
