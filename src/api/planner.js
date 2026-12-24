import { supabase } from '@/lib/supabase';
import { getUserId } from '@/api/auth';

// The saved plan with its blocks, or null.
export async function getPlan() {
  const { data, error } = await supabase
    .from('study_plans')
    .select(
      'id, title, study_plan_items(id, day_label, time_range, title, session_type, is_completed, subjects(name))'
    )
    .eq('is_confirmed', true)
    .order('created_at', { ascending: false })
    .order('order_index', { referencedTable: 'study_plan_items' })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// Saves an AI plan. It replaces the old plan.
export async function savePlan({ plan, horizon, dailyHours, subjects }) {
  const userId = await getUserId();
  const { data: saved, error } = await supabase
    .from('study_plans')
    .insert({
      user_id: userId,
      title: plan.title,
      horizon,
      daily_hours: dailyHours,
      is_confirmed: true,
    })
    .select('id')
    .single();
  if (error) throw error;

  // The AI knows only the names of the subjects, so find their ids.
  const findSubject = (name) =>
    subjects.find((subject) => subject.name.toLowerCase() === name.toLowerCase())?.id ?? null;

  const { error: blocksError } = await supabase.from('study_plan_items').insert(
    plan.blocks.map((block, index) => ({
      study_plan_id: saved.id,
      user_id: userId,
      subject_id: findSubject(block.subjectName),
      day_label: block.dayLabel,
      time_range: block.timeRange,
      title: block.title,
      session_type: block.sessionType,
      duration_minutes: Math.round(block.durationMinutes),
      order_index: index,
    }))
  );
  if (blocksError) {
    await deletePlan(saved.id);
    throw blocksError;
  }

  // Delete the old plan last, so a failed save does not lose it.
  const { error: oldError } = await supabase.from('study_plans').delete().neq('id', saved.id);
  if (oldError) throw oldError;
}

export async function setBlockDone(id, done) {
  const { error } = await supabase
    .from('study_plan_items')
    .update({ is_completed: done })
    .eq('id', id);
  if (error) throw error;
}

// Its blocks are deleted too.
export async function deletePlan(id) {
  const { error } = await supabase.from('study_plans').delete().eq('id', id);
  if (error) throw error;
}
