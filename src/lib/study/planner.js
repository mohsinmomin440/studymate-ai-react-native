// Days of a study plan. No UI and no database here.

// Puts the blocks of a plan under their day, in the same order.
export function groupByDay(blocks) {
  const days = [];
  for (const block of blocks) {
    let day = days.find((item) => item.label === block.day_label);
    if (!day) {
      day = { label: block.day_label, blocks: [] };
      days.push(day);
    }
    day.blocks.push(block);
  }
  return days;
}
