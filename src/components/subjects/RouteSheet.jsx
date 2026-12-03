import { Text, View } from 'react-native';
import { saveTasks } from '@/api/tasks';
import Button from '@/components/ui/Button';
import ErrorText from '@/components/ui/ErrorText';
import QueryState from '@/components/ui/QueryState';
import Sheet from '@/components/ui/Sheet';
import { makeStyles, useTheme } from '@/context/settings';
import { useSave, useTasks } from '@/lib/queries';
import { dateText } from '@/lib/study/dates';
import { examRoute, routeTasks } from '@/lib/study/route';
import { toHex } from '@/lib/subjectLook';
import { radius, space } from '@/lib/theme';

// Shows a day for every unfinished chapter until the exam, and saves the days as tasks.
export default function RouteSheet({ subject, exam, onClose }) {
  const { text } = useTheme();
  const styles = useStyles();
  const tasks = useTasks();
  const color = toHex(subject.color_hex);

  const route = examRoute(subject.chapters, exam.exam_at);
  const list = routeTasks(route, subject, tasks.data ?? []);
  const isUpdate = list.some((task) => task.id);
  const save = useSave(() => saveTasks(list), ['tasks'], onClose);

  return (
    <Sheet title={`Route to ${subject.name}`} onClose={onClose}>
      <Text style={text.body}>
        Your unfinished chapters, spread evenly until the exam. If you fall behind, open this again and update the
        dates.
      </Text>

      <View>
        {route.map(({ date, chapters }) => (
          <View key={date.toISOString()} style={styles.row}>
            <View style={styles.rail}>
              <View style={[styles.line, { backgroundColor: color }]} />
              <View style={[styles.stop, { borderColor: color }]} />
            </View>
            <View style={styles.words}>
              <Text style={text.small}>{dateText(date)}</Text>
              <Text style={text.bodyMedium}>
                {chapters.length > 0 ? chapters.map((chapter) => chapter.title).join(', ') : 'Revision'}
              </Text>
            </View>
          </View>
        ))}
        <View style={styles.row}>
          <View style={styles.rail}>
            <View style={[styles.stop, styles.exam]} />
          </View>
          <View style={styles.words}>
            <Text style={text.small}>{dateText(exam.exam_at)}</Text>
            <Text style={text.button}>Exam</Text>
          </View>
        </View>
      </View>

      {/* Without the task list the route could make copies. */}
      <QueryState query={tasks}>
        <ErrorText error={save.error} />
        <Button
          title={isUpdate ? 'Update my tasks' : 'Add to my tasks'}
          onPress={() => save.mutate()}
          loading={save.isPending}
        />
      </QueryState>
    </Sheet>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  row: { flexDirection: 'row', gap: space.md },
  rail: { width: 24, alignItems: 'center' },
  line: { position: 'absolute', top: 12, bottom: -12, width: 6 },
  stop: {
    width: 22,
    height: 22,
    marginTop: 4,
    borderRadius: radius.round,
    borderWidth: 5,
    backgroundColor: colors.white,
  },
  exam: { borderColor: colors.ink },
  words: { flex: 1, paddingBottom: space.lg },
}));
