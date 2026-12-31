import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogue } from '../data/catalogue.ts';
import { driveAt, planDrive } from './drive.ts';

const pin = (id: string) => { const p = catalogue.find((x) => x.id === id)!; return [p.lng, p.lat]; };

test('a drive starts at the first pin and ends at the last, through each stop', () => {
  const drive = planDrive(['kandy', 'tea', 'ella'])!;
  assert.equal(drive.legs.length, 2);
  assert.deepEqual(driveAt(drive, 0).at, pin('kandy'));
  assert.deepEqual(driveAt(drive, drive.legs[1].from - 1).at, pin('tea'));
  assert.deepEqual(driveAt(drive, drive.ms).at, pin('ella'));
  assert.deepEqual(driveAt(drive, drive.ms + 9999).at, pin('ella'));
});

test('the line only grows, and the van never jumps', () => {
  const drive = planDrive(['kandy', 'tea', 'kandy'])!;
  let last = driveAt(drive, 0);
  for (let ms = 33; ms <= drive.ms; ms += 33) {
    const next = driveAt(drive, ms);
    assert.ok(next.line.length >= last.line.length);
    assert.ok(Math.hypot(next.at[0] - last.at[0], next.at[1] - last.at[1]) < 0.05);
    last = next;
  }
});

test('the way back uses the same road', () => {
  const there = planDrive(['galle', 'ella'])!.legs[0].points;
  assert.deepEqual(planDrive(['ella', 'galle'])!.legs[0].points, [...there].reverse());
});

test('one place, or the same place twice, is not a drive', () => {
  assert.equal(planDrive(['ella']), null);
  assert.equal(planDrive(['ella', 'ella']), null);
});

test('every pair of places has a road inside Sri Lanka', () => {
  const ids = catalogue.map((p) => p.id);
  for (const a of ids) for (const b of ids) {
    if (a >= b) continue;
    const { points } = planDrive([a, b])!.legs[0];
    assert.ok(points.length > 3, `${a} to ${b}`);
    assert.ok(points.every(([x, y]) => x > 79.4 && x < 82 && y > 5.8 && y < 10), `${a} to ${b}`);
  }
});
