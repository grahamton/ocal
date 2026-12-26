import test from 'node:test';
import assert from 'node:assert';
import {dayLabel, groupByDay} from '../src/features/gallery/dayGroups.ts';
import {createId} from '../src/shared/id.ts';

const at = (id: string, date: Date) => ({id, timestamp: date.toISOString()}) as never;
const daysAgo = (n: number) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
};

test('dayLabel uses plain words for recent days', () => {
  assert.strictEqual(dayLabel(daysAgo(0).toISOString()), 'Today');
  assert.strictEqual(dayLabel(daysAgo(1).toISOString()), 'Yesterday');
});

test('groupByDay puts a heading per day and two rocks per row', () => {
  const rows = groupByDay([
    at('a', daysAgo(0)),
    at('b', daysAgo(0)),
    at('c', daysAgo(0)),
    at('d', daysAgo(1)),
  ]);
  assert.deepStrictEqual(
    rows.map(r => (r.type === 'day' ? r.label : r.items.map(i => i.id).join('+'))),
    ['Today', 'a+b', 'c', 'Yesterday', 'd'],
  );
});

test('createId returns unique ids with a prefix', () => {
  assert.notStrictEqual(createId(), createId());
  assert.ok(createId().startsWith('find-'));
});
