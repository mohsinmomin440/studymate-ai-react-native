import Check from 'lucide-react-native/icons/check';
import { Pressable, Text, View } from 'react-native';
import { setTaskDone } from '@/api/tasks';
import ErrorText from '@/components/ui/ErrorText';
import { makeStyles, useTheme } from '@/context/settings';
import { success } from '@/lib/haptics';
import { useSave } from '@/lib/queries';
import { boardTime, isLate } from '@/lib/study/tasks';
import { radius, space } from '@/lib/theme';

// A task on the black board of Home, like a train on a departure board.
// color is the line color of its subject.
export default function BoardTask({ task, color }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const toggle = useSave(() => setTaskDone(task, !task.is_completed), ['tasks']);
  // While saving, already show the new tick.
  const done = toggle.isPending ? !task.is_completed : task.is_completed;

  return (
    <View style={styles.box}>
      <Pressable
        onPress={() => {
          if (!done) success();
          toggle.mutate();
        }}
        disabled={toggle.isPending}
        style={styles.row}
        accessibilityRole="checkbox"
        accessibilityLabel={`${task.title}, ${boardTime(task)}`}
        aria-checked={done}
      >
        <View style={[styles.station, { borderColor: color ?? colors.boardText }]}>
          {done && <Check size={15} color={colors.onWhite} strokeWidth={4} />}
        </View>
        <View style={styles.words}>
          <Text style={[text.bodyMedium, styles.title, done && styles.done]} numberOfLines={2}>
            {task.title}
          </Text>
          {task.subjects && (
            <Text style={[text.small, styles.subject]} numberOfLines={1}>
              {task.subjects.name}
            </Text>
          )}
        </View>
        <Text style={[text.button, styles.time, isLate(task) && styles.late]}>{boardTime(task)}</Text>
      </Pressable>
      <ErrorText error={toggle.error} />
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  box: { borderTopWidth: 1, borderColor: colors.onBoard },
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
  },
  station: {
    width: 28,
    height: 28,
    borderRadius: radius.round,
    borderWidth: 5,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: { flex: 1 },
  title: { color: colors.white },
  done: { color: colors.boardText, textDecorationLine: 'line-through' },
  subject: { color: colors.boardText },
  time: { color: colors.led },
  late: { color: colors.boardLate },
}));
