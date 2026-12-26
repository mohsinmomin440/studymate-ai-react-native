import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Text } from 'react-native';
import { deletePlan, getPlan, savePlan, setBlockDone } from '@/api/planner';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import CheckRow from '@/components/ui/CheckRow';
import DeleteButton from '@/components/ui/DeleteButton';
import ErrorText from '@/components/ui/ErrorText';
import PlanForm from '@/components/planner/PlanForm';
import QueryState from '@/components/ui/QueryState';
import Screen from '@/components/ui/Screen';
import { useSave, useSubjects } from '@/lib/queries';
import { groupByDay } from '@/lib/study/planner';
import { useTheme } from '@/context/settings';

export default function Planner() {
  const saved = useQuery({ queryKey: ['plan'], queryFn: getPlan });
  // draft: { plan, horizon, dailyHours } from the AI, not saved yet
  const [draft, setDraft] = useState(null);
  const [making, setMaking] = useState(false);

  function close() {
    setDraft(null);
    setMaking(false);
  }

  let content;
  if (draft) {
    content = <Draft draft={draft} replaces={!!saved.data} onAgain={() => setDraft(null)} onSaved={close} />;
  } else if (making || saved.data === null) {
    content = (
      <>
        <PlanForm onMade={setDraft} />
        {saved.data && <Button title="Keep the old plan" type="link" onPress={close} />}
      </>
    );
  } else if (saved.data) {
    content = <SavedPlan plan={saved.data} onNew={() => setMaking(true)} />;
  } else {
    content = <QueryState query={saved} />;
  }

  return (
    <Screen title="Planner" back scroll>
      {content}
    </Screen>
  );
}

// The student checks the AI plan before it is saved.
function Draft({ draft, replaces, onAgain, onSaved }) {
  const { text } = useTheme();
  const subjects = useSubjects();
  const save = useSave(
    () => savePlan({ ...draft, subjects: subjects.data ?? [] }),
    ['plan'],
    onSaved
  );
  const blocks = draft.plan.blocks.map((block, index) => ({ ...block, id: index, day_label: block.dayLabel }));

  return (
    <>
      <Text style={text.heading}>{draft.plan.title}</Text>
      <Text style={text.body}>
        Check the plan, then save it.{replaces ? ' It replaces your old plan.' : ''}
      </Text>
      {groupByDay(blocks).map((day) => (
        <Card key={day.label}>
          <Text style={text.button} accessibilityRole="header">
            {day.label}
          </Text>
          {day.blocks.map((block) => (
            <Text key={block.id} style={text.body}>
              {block.timeRange}  ·  {block.title}
            </Text>
          ))}
        </Card>
      ))}
      <ErrorText error={save.error} />
      <Button title="Save plan" onPress={() => save.mutate()} loading={save.isPending} />
      <Button title="Change and make again" type="plain" onPress={onAgain} disabled={save.isPending} />
    </>
  );
}

function SavedPlan({ plan, onNew }) {
  const { text } = useTheme();
  const remove = useSave(deletePlan, ['plan']);

  return (
    <>
      <Text style={text.heading}>{plan.title}</Text>
      {groupByDay(plan.study_plan_items).map((day) => (
        <Card key={day.label}>
          <Text style={text.button} accessibilityRole="header">
            {day.label}
          </Text>
          {day.blocks.map((block) => (
            <BlockRow key={block.id} block={block} />
          ))}
        </Card>
      ))}
      <Button title="Make a new plan" onPress={onNew} />
      <ErrorText error={remove.error} />
      <DeleteButton
        title="Delete plan"
        question="Delete this plan?"
        onDelete={() => remove.mutate(plan.id)}
        loading={remove.isPending}
      />
    </>
  );
}

function BlockRow({ block }) {
  const toggle = useSave(() => setBlockDone(block.id, !block.is_completed), ['plan']);
  const kind = { study: '', revision: 'Revision', break: 'Break', recovery: 'Catch up' };

  return (
    <>
      <CheckRow
        title={block.title}
        note={[block.time_range, block.subjects?.name, kind[block.session_type]]
          .filter(Boolean)
          .join('  ·  ')}
        // While saving, already show the new tick.
        done={toggle.isPending ? !block.is_completed : block.is_completed}
        busy={toggle.isPending}
        onToggle={() => toggle.mutate()}
      />
      <ErrorText error={toggle.error} />
    </>
  );
}
