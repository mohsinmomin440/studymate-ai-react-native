import ListChecks from 'lucide-react-native/icons/list-checks';
import Plus from 'lucide-react-native/icons/plus';
import { useState } from 'react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Chips from '@/components/ui/Chips';
import EmptyState from '@/components/ui/EmptyState';
import QueryState from '@/components/ui/QueryState';
import Screen from '@/components/ui/Screen';
import TaskRow from '@/components/tasks/TaskRow';
import TaskSheet from '@/components/tasks/TaskSheet';
import { useTasks } from '@/lib/queries';
import { groupTasks } from '@/lib/study/tasks';

const STEP = 30; // tasks drawn at once. A long list makes the phone slow

const EMPTY = {
  today: ['Nothing for today', 'Add a task, or enjoy the free time.'],
  upcoming: ['Nothing coming up', 'Tasks for later days and tasks without a date are shown here.'],
  done: ['No finished tasks', 'Tick a task and it will be shown here.'],
};

export default function Tasks() {
  const tasks = useTasks();
  const [tab, setTab] = useState('today');
  const [shown, setShown] = useState(STEP);
  // null: closed, {}: new task, { task }: edit this task
  const [sheet, setSheet] = useState(null);

  const groups = groupTasks(tasks.data ?? []);
  const list = tab === 'done' ? [...groups.done].reverse() : groups[tab]; // newest finished first
  const [emptyTitle, emptyMessage] = EMPTY[tab];

  return (
    <Screen title="Tasks" tab scroll>
      <Chips
        value={tab}
        onChange={(value) => {
          setTab(value);
          setShown(STEP);
        }}
        options={[
          { value: 'today', title: 'Today' },
          { value: 'upcoming', title: 'Upcoming' },
          { value: 'done', title: 'Done' },
        ]}
      />
      <QueryState query={tasks}>
        {list.length === 0 ? (
          <EmptyState icon={ListChecks} title={emptyTitle} message={emptyMessage} />
        ) : (
          <Card>
            {list.slice(0, shown).map((task) => (
              <TaskRow key={task.id} task={task} onEdit={() => setSheet({ task })} />
            ))}
          </Card>
        )}
        {list.length > shown && (
          <Button title="Show more" type="link" onPress={() => setShown(shown + STEP)} />
        )}
        <Button title="Add task" icon={Plus} onPress={() => setSheet({})} />
      </QueryState>

      {sheet && <TaskSheet task={sheet.task} onClose={() => setSheet(null)} />}
    </Screen>
  );
}
