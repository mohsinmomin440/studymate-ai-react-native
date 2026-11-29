import { useRouter } from 'expo-router';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Gauge from '@/components/readiness/Gauge';
import ReadinessSheet from '@/components/readiness/ReadinessSheet';
import Button from '@/components/ui/Button';
import { makeStyles, useTheme } from '@/context/settings';
import { useDecks, useSessions } from '@/lib/queries';
import { examForecast, nextSteps, readiness } from '@/lib/study/readiness';
import { radius, shadow, space } from '@/lib/theme';

// The ticket on Home. The upper part shows how ready the student is for the next exam,
// the lower part shows the best thing to do now.
export default function TicketCard({ exam, subject }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const decks = useDecks();
  const sessions = useSessions();
  const [open, setOpen] = useState(false);

  // The score needs all the data. Without it a wrong low number would be shown.
  const loaded = subject && decks.data && sessions.data;
  const ready = loaded && readiness(subject, decks.data, sessions.data);
  const steps = loaded ? nextSteps(subject, decks.data, sessions.data) : [];
  const forecast = loaded && examForecast(subject, decks.data, sessions.data, exam.exam_at);
  const step = setupStep(exam, subject) ?? studyStep(steps[0], subject);

  return (
    <View style={styles.ticket}>
      {ready && (
        <>
          <Pressable
            onPress={() => setOpen(true)}
            style={styles.score}
            accessibilityRole="button"
            accessibilityLabel={`${ready.score} percent ready for ${subject.name}. See why`}
          >
            <Gauge score={ready.score} />
            <View style={styles.flex}>
              <Text style={text.heading}>Ready for {subject.name}</Text>
              <Text style={text.small}>
                {forecast
                  ? `${forecast.score}% on the exam day if you stop now`
                  : 'See how to raise this score'}
              </Text>
            </View>
            <ChevronRight size={22} color={colors.muted} />
          </Pressable>
          <View style={styles.tear}>
            <View style={[styles.hole, styles.leftHole]} />
            <View style={styles.dashes} />
            <View style={[styles.hole, styles.rightHole]} />
          </View>
        </>
      )}

      <View style={[styles.next, !ready && styles.alone]}>
        <View>
          <Text style={text.small}>{step.note}</Text>
          <Text style={[text.title, styles.title]} numberOfLines={2}>
            {step.title}
          </Text>
        </View>
        <Button title={step.button} icon={ArrowRight} onPress={() => router.push(step.path)} />
      </View>

      {open && (
        <ReadinessSheet
          subject={subject}
          ready={ready}
          forecast={forecast}
          steps={steps}
          onClose={() => setOpen(false)}
        />
      )}
    </View>
  );
}

// What is missing before the app can help, or null.
function setupStep(exam, subject) {
  if (!exam) return { note: 'No exam yet', title: 'Add your next exam', button: 'Add exam', path: '/exams' };
  if (!subject) return { note: exam.title, title: 'Choose a subject', button: 'Open exams', path: '/exams' };
  if (subject.chapters.length === 0) {
    return { note: subject.name, title: 'Add its chapters', button: 'Add chapters', path: `/subject/${subject.id}` };
  }
  return null;
}

function studyStep(step, subject) {
  const path = `/subject/${subject.id}`;
  if (!step) return { note: subject.name, title: 'Revise for the exam', button: 'Open subject', path };

  const note = `Best next step: ${step.minutes} min, +${step.points}%`;
  if (step.type === 'cards') return { note, title: step.title, button: 'Start review', path: `/deck/${step.deckId}` };
  if (step.type === 'focus') return { note, title: step.title, button: 'Open focus', path: '/focus' };
  return { note, title: step.title, button: 'Go to chapter', path };
}

const useStyles = makeStyles(({ colors }) => ({
  flex: { flex: 1 },
  ticket: { borderRadius: radius.card, backgroundColor: colors.card, boxShadow: shadow },
  score: { flexDirection: 'row', alignItems: 'center', gap: space.lg, padding: space.lg, paddingBottom: space.sm },

  // The line where a ticket is torn, with a half hole on each side.
  tear: { height: 20, justifyContent: 'center' },
  dashes: { marginHorizontal: space.side, borderTopWidth: 2, borderStyle: 'dashed', borderColor: colors.line },
  hole: { position: 'absolute', width: 20, height: 20, borderRadius: radius.round, backgroundColor: colors.page },
  leftHole: { left: -10 },
  rightHole: { right: -10 },

  next: { gap: space.md, padding: space.lg, paddingTop: space.sm },
  alone: { paddingTop: space.lg }, // no score above it
  title: { fontSize: 25, lineHeight: 31 },
}));
