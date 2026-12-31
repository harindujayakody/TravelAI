import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emptyDetails, inMoney, type Trip } from '../data/trips.ts';
import { tripSummary } from './summary.ts';

const member = { userId: null, organiser: false, onBoard: false, former: false, sharesCosts: true };
const trip: Trip = {
  ...emptyDetails,
  id: 't', name: 'Ella weekend', dates: '22 January', photoId: 'ella',
  members: [{ ...member, id: 'a', name: 'Amaya', status: 'going' }, { ...member, id: 'k', name: 'Kamal', status: 'no' }],
  days: [[{ id: 's', name: 'Ella Rock', time: '6:00 am', note: 'Bring water' }], []],
  items: [
    { id: '1', name: 'Speaker', who: 'a', packed: false, mine: false },
    { id: '2', name: 'Medicine', who: 'a', packed: false, mine: true },
  ],
  food: { a: 'No nuts' },
  collected: { a: 5000 },
};

test('the shared summary has the plan but nothing private', () => {
  const text = tripSummary(trip);
  assert.match(text, /Ella weekend\n22 January/);
  assert.match(text, /- 6:00 am, Ella Rock, Bring water/);
  assert.match(text, /- Speaker \(Amaya\)/);
  for (const hidden of ['Medicine', 'No nuts', '5000', 'Kamal', 'Day 2']) assert.ok(!text.includes(hidden), hidden);
});

test('people in the money records are found', () => {
  const expenses = [{ id: 'e', title: 'Lunch', amount: 100, paidBy: 'p', sharedBy: ['s'] }];
  const has = (id: string) => inMoney({ ...trip, expenses }, id);
  assert.deepEqual(['a', 'p', 's', 'k'].map(has), [true, true, true, false]);
});
