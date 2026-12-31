import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addPlan, readPlan, roughKm } from './plan.ts';

const stop = (id: string) => ({ id, why: 'x' });

test('a plan keeps known places once each and needs every day filled', () => {
  assert.deepEqual(readPlan([[stop('kandy'), stop('kandy'), stop('atlantis'), null, { id: 'ella' }]], 1), { days: [[stop('kandy')]] });
  assert.equal(readPlan([[stop('kandy')], [stop('kandy')]], 2), null);
  assert.equal(readPlan([[stop('kandy')]], 2), null);
  assert.equal(readPlan('no', 1), null);
});

test('adding a plan keeps existing stops, skips repeats and gives every stop its own id', () => {
  const mine = { id: 'a', name: "Kamal's house", time: '9:00 am' };
  const kandy = { id: 'b', placeId: 'kandy', name: 'Temple', time: '' };
  const days = addPlan([[mine, kandy]], { days: [[stop('kandy'), stop('peradeniya')], [stop('ella'), stop('ravana')]] });
  assert.deepEqual(days.map((d) => d.map((x) => x.placeId ?? x.name)), [["Kamal's house", 'kandy', 'peradeniya'], ['ella', 'ravana']]);
  assert.equal(new Set(days.flat().map((x) => x.id)).size, 5);
  assert.equal(addPlan([[], [], [mine]], { days: [[stop('ella')]] }).length, 3);
});

test('rough distances are close to the real road', () => {
  const km = roughKm(['gangaramaya', 'kandy']); // about 115 km by road
  assert.ok(km >= 100 && km <= 150, `${km}`);
  assert.equal(roughKm(['kandy']), 0);
});
