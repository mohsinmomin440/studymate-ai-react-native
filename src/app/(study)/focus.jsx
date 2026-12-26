import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Pause from 'lucide-react-native/icons/pause';
import Play from 'lucide-react-native/icons/play';
import Square from 'lucide-react-native/icons/square';
import { useState } from 'react';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '@/components/ui/Button';
import Train from '@/components/metro/Train';
import BoardButton from '@/components/ui/BoardButton';
import ProgressBar from '@/components/ui/ProgressBar';
import Sheet from '@/components/ui/Sheet';
import SubjectChips from '@/components/subjects/SubjectChips';
import { friendlyError } from '@/lib/errors';
import { useFocusTimer, useTimeLeft } from '@/context/focus';
import { useSubjects } from '@/lib/queries';
import { clockText, PHASE_MINUTES } from '@/lib/study/timer';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';

export default function Focus() {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { timer, chooseSubject, start, pause, stop, save, hasUnsaved } = useFocusTimer();
  const left = useTimeLeft();
  const subjects = useSubjects();
  const [choosing, setChoosing] = useState(false);

  const isBreak = timer.phase === 'break';
  const running = !!timer.endsAt;
  const started = !!timer.startedAt;
  const subject = subjects.data?.find((item) => item.id === timer.subjectId);
  // The train gets the height that the title, words and buttons leave free.
  const freeHeight = height - insets.top - insets.bottom - 370;
  const trainWidth = Math.max(180, Math.min(width, freeHeight * 0.7, 420));

  const passed = 1 - left / (PHASE_MINUTES[timer.phase] * 60000);

  let title = isBreak ? 'Break' : 'Focus';
  if (started && !running) title = 'Paused';

  let startTitle = isBreak ? 'Start break' : 'Start focus';
  if (started) startTitle = 'Continue';

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <LinearGradient colors={colors.boardGradient} style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.xl },
        ]}
      >
        <View style={styles.top}>
          <BoardButton icon={ArrowLeft} label="Go back" onPress={goBack} />
          <Text style={[text.heading, styles.title]} accessibilityRole="header">
            {title}
          </Text>
        </View>

        <View style={styles.middle}>
          <Train time={clockText(left)} moving={running && !isBreak} width={trainWidth} />
          <View>
            <Text style={[text.title, styles.message]} numberOfLines={2}>
              {isBreak ? 'Rest your eyes' : (subject?.name ?? 'No subject')}
            </Text>
            <Text style={[text.body, styles.nextStop]}>
              {isBreak ? 'The train waits here for 5 minutes' : 'Next stop: 5 minute break'}
            </Text>
          </View>
          {started && (
            <View style={styles.progress}>
              <ProgressBar value={passed} />
            </View>
          )}
          {hasUnsaved && save.error && (
            <View style={styles.error}>
              <Text style={[text.body, styles.message]} accessibilityLiveRegion="polite">
                Your study time is not saved yet. {friendlyError(save.error)}
              </Text>
              <Button title="Save again" type="white" onPress={() => save.mutate()} loading={save.isPending} />
            </View>
          )}
        </View>

        <View style={styles.buttons}>
          <View style={styles.main}>
            {running ? (
              <Button title="Pause" type="white" icon={Pause} onPress={pause} />
            ) : (
              <Button title={startTitle} icon={Play} onPress={start} />
            )}
          </View>
          {started && (
            <BoardButton
              icon={Square}
              label={isBreak ? 'Stop break' : 'Stop and save'}
              onPress={stop}
              size={56}
            />
          )}
        </View>
        {!started && isBreak && <Button title="Skip break" type="dim" onPress={stop} />}
        {!started && !isBreak && (
          <Button title="Choose subject" type="dim" onPress={() => setChoosing(true)} />
        )}
      </ScrollView>

      {choosing && (
        <Sheet title="What will you study?" onClose={() => setChoosing(false)}>
          <SubjectChips
            value={timer.subjectId}
            onChange={(id) => {
              chooseSubject(id);
              setChoosing(false);
            }}
          />
        </Sheet>
      )}
    </LinearGradient>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  screen: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: space.side, gap: space.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  title: { flex: 1, color: colors.white },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
  nextStop: { color: colors.boardText, textAlign: 'center' },
  message: { color: colors.white, textAlign: 'center' },
  progress: { alignSelf: 'stretch' },
  error: { gap: space.md, padding: space.lg, borderRadius: radius.card, backgroundColor: colors.onBoard },
  buttons: { flexDirection: 'row', gap: space.md },
  main: { flex: 1 },
}));
