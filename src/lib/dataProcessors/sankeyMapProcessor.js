import { getMapsData } from "./getDataBySource";

export function buildMapsBranches(events, maxBranches = 7) {
  const mapEvents = getMapsData(events).filter(
    (e) => (e.record?.Standard_Action ?? e.Standard_Action) === 'Directions to'
  );

  const counts = new Map();

  for (const m of mapEvents) {
    const category = (m.record?.genres ?? m.genres ?? '').trim().toLowerCase() || 'other';
    counts.set(category, (counts.get(category) || 0) + 1);
  }

  let otherCount = counts.get('other') || 0;
  counts.delete('other');

  const sorted = Array.from(counts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  const top = sorted.slice(0, maxBranches);
  const overflowSum = sorted.slice(maxBranches).reduce((sum, item) => sum + item.count, 0);
  otherCount += overflowSum;

  if (otherCount > 0) {
    top.push({ label: 'other', count: otherCount });
  }

  return top;
}