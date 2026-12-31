import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countdown, dayPart, formatDates, monthGrid, monthsOf, nextTrip, parseRange, pickDay } from './dates.ts';

test('dates read naturally, and old free text stays as typed', () => {
  assert.equal(formatDates('2027-01-22/2027-01-24'), '22 to 24 January 2027');
  assert.equal(formatDates('2027-01-30/2027-02-02'), '30 January to 2 February 2027');
  assert.equal(formatDates('2026-12-31/2027-01-02'), '31 December 2026 to 2 January 2027');
  assert.equal(formatDates('2027-01-22/2027-01-22'), '22 January 2027');
  assert.equal(formatDates('Poya weekend'), 'Poya weekend');
  assert.equal(parseRange('2027-01-24/2027-01-22'), null);
});

test('countdown before, during and after a trip', () => {
  const trip = '2027-01-22/2027-01-24';
  assert.equal(countdown(trip, '2026-12-31'), 'In 22 days');
  assert.equal(countdown(trip, '2027-01-21'), 'Tomorrow');
  assert.equal(countdown(trip, '2027-01-22'), 'Day 1 of 3');
  assert.equal(countdown(trip, '2027-01-24'), 'Day 3 of 3');
  assert.equal(countdown(trip, '2027-01-25'), '');
  assert.equal(countdown('January', '2027-01-01'), '');
});

test('month grid starts on Monday and handles leap years', () => {
  const jan = monthGrid(2027, 0);
  assert.equal(jan.indexOf('2027-01-01'), 4); // a Friday
  assert.equal(jan.length % 7, 0);
  assert.ok(monthGrid(2028, 1).includes('2028-02-29'));
  assert.ok(!monthGrid(2027, 1).includes('2027-02-29'));
});

test('tapping days builds a range', () => {
  const first = pickDay('', '2027-01-22', false);
  assert.equal(first, '2027-01-22/2027-01-22');
  assert.equal(pickDay(first, '2027-01-24', true), '2027-01-22/2027-01-24');
  assert.equal(pickDay(first, '2027-01-20', true), '2027-01-20/2027-01-20');
});

test('greeting, best months and the next trip', () => {
  assert.deepEqual([4, 5, 12, 16, 20].map(dayPart), ['night', 'morning', 'day', 'evening', 'night']);
  assert.deepEqual(monthsOf('Dec to Apr'), [11, 0, 1, 2, 3]);
  assert.deepEqual(monthsOf('May to Sep'), [4, 5, 6, 7, 8]);
  assert.deepEqual(monthsOf(), []);
  const trips = [{ dates: '' }, { dates: '2027-03-01/2027-03-02' }, { dates: '2027-01-22/2027-01-24' }, { dates: '2026-01-01/2026-01-02' }];
  assert.equal(nextTrip(trips, '2027-01-23'), trips[2]);
  assert.equal(nextTrip(trips, '2027-02-01'), trips[1]);
  assert.equal(nextTrip(trips, '2027-04-01'), trips[0]);
  assert.equal(nextTrip([trips[3]], '2027-04-01'), undefined);
});
