import { useMutation } from '@tanstack/react-query';
import WandSparkles from 'lucide-react-native/icons/wand-sparkles';
import { useState } from 'react';
import { Text } from 'react-native';
import { makePlan } from '@/api/ai';
import { useExams, useSubjects, useTasks } from '@/lib/queries';
import { dateText, daysUntil } from '@/lib/study/dates';
import { examCountdown } from '@/lib/study/exams';
import { useTheme } from '@/context/settings';
import Button from '@/components/ui/Button';
import Chips from '@/components/ui/Chips';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import QueryState from '@/components/ui/QueryState';

const HOURS = [1, 2, 3, 4, 6].map((hours) => ({ value: hours, title: `${hours}` }));
const LENGTHS = [
  { value: 'daily', title: 'Today' },
  { value: 'weekly', title: '7 days' },
];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Asks for the study hours and lets the AI make a plan.
export default function PlanForm({ onMade }) {
  const { text } = useTheme();
  const subjects = useSubjects();
  const tasks = useTasks();
  const exams = useExams();

  const [dailyHours, setDailyHours] = useState(2);
  const [horizon, setHorizon] = useState('weekly');
  const [goal, setGoal] = useState('');
  const [weak, setWeak] = useState([]); // subject names

  const make = useMutation({
    mutationFn: makePlan,
    onSuccess: (plan) => onMade({ plan, horizon, dailyHours }),
  });

  function start() {
    // The server does not know the student's day. Few blocks keep the AI answer short enough.
    const rules =
      horizon === 'weekly'
        ? `Plan 7 days starting today, ${DAYS[new Date().getDay()]}. Use at most 4 blocks a day.`
        : 'Plan only today. Use "Today" as the day label.';

    make.mutate({
      dailyHours,
      horizon,
      dailyGoal: `${goal.trim() || 'Prepare for exams and finish tasks'}. ${rules}`,
      subjects: subjects.data.map((subject) => subject.name),
      weakSubjects: weak,
      pendingTasks: tasks.data
        .filter((task) => !task.is_completed)
        .map((task) => `${task.title} (${dateText(task.due_at)})`),
      upcomingExams: exams.data
        .filter((exam) => daysUntil(exam.exam_at) >= 0)
        .map((exam) => `${exam.subject_name} ${exam.title} (${examCountdown(exam.exam_at)})`),
    });
  }

  return (
    <QueryState query={subjects}>
      <QueryState query={tasks}>
        <QueryState query={exams}>
          <Text style={text.body}>AI makes a timetable from your subjects, tasks and exams.</Text>
          <Chips label="Plan for" options={LENGTHS} value={horizon} onChange={setHorizon} />
          <Chips label="Hours a day" options={HOURS} value={dailyHours} onChange={setDailyHours} />
          {subjects.data?.length > 0 && (
            <Chips
              label="Weak subjects"
              options={subjects.data.map((subject) => ({ value: subject.name, title: subject.name }))}
              value={weak}
              onChange={setWeak}
              multiple
            />
          )}
          <Input
            label="Goal (optional)"
            placeholder="Example: Finish DBMS unit 3"
            value={goal}
            onChangeText={setGoal}
            maxLength={300}
          />
          <ErrorText error={make.error} />
          <Button
            title={make.isPending ? 'Making your plan' : 'Make plan'}
            icon={WandSparkles}
            onPress={start}
            loading={make.isPending}
          />
        </QueryState>
      </QueryState>
    </QueryState>
  );
}
