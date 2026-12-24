import { addDays } from '@/lib/study/dates';
import { supabase } from '@/lib/supabase';
import { getUserId } from '@/api/auth';

// Study sessions of the last year, newest first.
export async function getSessions() {
  const { data, error } = await supabase
    .from('study_sessions')
    .select('subject_id, duration_minutes, ended_at')
    .gte('ended_at', addDays(new Date(), -365).toISOString())
    .order('ended_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function addSession(session) {
  const row = { ...session, mode: 'pomodoro', user_id: await getUserId() };
  const { error } = await supabase.from('study_sessions').insert(row);

  // 23503: the subject was deleted while the timer was running. Keep the study time.
  if (error?.code === '23503' && session.subject_id) {
    await addSession({ ...session, subject_id: null });
  } else if (error) {
    throw error;
  }
}
