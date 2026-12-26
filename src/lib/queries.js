import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getDecks } from '@/api/decks';
import { getExams } from '@/api/exams';
import { getNotes } from '@/api/notes';
import { getSessions } from '@/api/sessions';
import { getSubjects } from '@/api/subjects';
import { getTasks } from '@/api/tasks';

// Data used by more than one screen. The same key means the same saved copy.
export const useSubjects = () => useQuery({ queryKey: ['subjects'], queryFn: getSubjects });
export const useTasks = () => useQuery({ queryKey: ['tasks'], queryFn: getTasks });
export const useExams = () => useQuery({ queryKey: ['exams'], queryFn: getExams });
export const useNotes = () => useQuery({ queryKey: ['notes'], queryFn: getNotes });
export const useDecks = () => useQuery({ queryKey: ['decks'], queryFn: getDecks });
export const useSessions = () => useQuery({ queryKey: ['sessions'], queryFn: getSessions });

// Runs a save or delete, then loads the changed lists again.
// onDone runs as soon as Supabase confirms. isPending stays true until the lists are new,
// so a tick does not jump back.
// keys is a list like ['tasks'] or ['subjects', 'exams'].
export function useSave(action, keys, onDone) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: (result, values) => {
      const refresh = Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
      onDone?.(result, values);
      return refresh;
    },
  });
}
