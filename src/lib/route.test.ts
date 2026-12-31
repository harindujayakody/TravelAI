import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogue } from '../data/catalogue.ts';
import { drawn, planRoute, roadKm } from './route.ts';

const pin = (id: string) => { const p = catalogue.find((x) => x.id === id)!; return [p.lng, p.lat]; };

test('the route runs from the first pin to the last, through each stop', () => {
  const { points } = planRoute(['kandy', 'tea', 'ella'])!;
  assert.deepEqual(points[0], pin('kandy'));
  assert.deepEqual(points.at(-1), pin('ella'));
  assert.ok(points.some((p) => String(p) === String(pin('tea'))));
});

test('the coloured part only grows, and its steps stay in order as maps require', () => {
  let last = 0;
  for (let part = 0; part <= 1; part += 0.01) {
    const at = (drawn(part, 'blue') as unknown[]).filter((x) => typeof x === 'number');
    assert.ok(at.every((x, i) => !i || x > at[i - 1]) && at.at(-1)! <= 1, `${at}`);
    assert.ok(at.at(-1)! > last);
    last = at.at(-1)!;
  }
  assert.deepEqual(drawn(1, 'blue').slice(3), [0, 'blue', 1, 'blue']);
});

test('distances follow the road, both ways, and add up', () => {
  const km = roadKm(['kandy', 'tea']);
  assert.ok(km > 65 && km < 90, `${km}`); // about 77 km on the A5
  assert.equal(roadKm(['tea', 'kandy']), km);
  assert.equal(roadKm(['kandy', 'tea', 'tea', 'kandy']), km * 2);
  assert.equal(roadKm(['kandy']), 0);
});

test('the way back uses the same road', () => {
  assert.deepEqual(planRoute(['ella', 'galle'])!.points, [...planRoute(['galle', 'ella'])!.points].reverse());
});

test('one place, or the same place twice, is not a route', () => {
  assert.equal(planRoute(['ella']), null);
  assert.equal(planRoute(['ella', 'ella']), null);
});

test('every pair of places has a road inside Sri Lanka', () => {
  const ids = catalogue.map((p) => p.id);
  for (const a of ids) for (const b of ids) {
    if (a >= b) continue;
    const { points } = planRoute([a, b])!;
    assert.ok(points.length > 3, `${a} to ${b}`);
    assert.ok(points.every(([x, y]) => x > 79.4 && x < 82 && y > 5.8 && y < 10), `${a} to ${b}`);
  }
});
