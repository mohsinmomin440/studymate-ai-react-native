import assert from 'node:assert/strict';
import { test } from 'node:test';
import { groupByDay } from '../src/lib/study/planner.js';

test('plan blocks are grouped by day', () => {
  const block = (day_label, title) => ({ day_label, title });
  const days = groupByDay([block('Monday', '1'), block('Monday', '2'), block('Tuesday', '3')]);
  assert.deepEqual(days.map((day) => [day.label, day.blocks.length]), [['Monday', 2], ['Tuesday', 1]]);
});
