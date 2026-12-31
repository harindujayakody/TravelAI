import assert from 'node:assert/strict';
import { test } from 'node:test';
import { balances, FUND, fuelCost, lkr, parseNumber, settle, shareOf, split, sum } from './money.ts';

test('split adds up to the exact total', () => {
  assert.deepEqual(split(100, ['a', 'b', 'c']), { a: 34, b: 33, c: 33 });
  for (const n of [1, 2, 3, 7, 11]) {
    const people = Array.from({ length: n }, (_, i) => 'p' + i);
    assert.equal(sum(Object.values(split(8450, people))), 8450);
  }
});

test('fund and out-of-pocket expenses settle to zero', () => {
  const collected = { a: 1000, b: 1000, c: 400, d: 0 };
  const net = balances(collected, [
    { id: '1', title: 'Van', amount: 1500, paidBy: FUND, sharedBy: ['a', 'b', 'c'] },
    { id: '2', title: 'Snacks', amount: 100, paidBy: 'b', sharedBy: ['a', 'b', 'c'] },
  ]);
  assert.equal(net.a, 1000 - 500 - 34);
  assert.equal(net.b, 1000 + 100 - 500 - 33);
  assert.equal(net.c, 400 - 500 - 33);
  assert.equal(net.d, 0);
  assert.equal(net[FUND], -(2400 - 1500));
  assert.equal(sum(Object.values(net)), 0);

  const after = { ...net };
  for (const t of settle(net)) {
    after[t.from] += t.amount;
    after[t.to] -= t.amount;
  }
  assert.ok(Object.values(after).every((n) => n === 0));
});

test('a member who drops out gets their money back', () => {
  const net = balances({ a: 500, gone: 500 }, [{ id: '1', title: 'Van', amount: 400, paidBy: FUND, sharedBy: ['a'] }]);
  assert.equal(net.gone, 500);
});

test('fuel cost', () => {
  assert.deepEqual(fuelCost({ km: 300, kmPerLitre: 12, price: 300, returnTrip: false }), { totalKm: 300, litres: 25, cost: 7500 });
  assert.equal(fuelCost({ km: 300, kmPerLitre: 12, price: 300, returnTrip: true })?.cost, 15000);
  assert.equal(fuelCost({ km: 300, kmPerLitre: 0, price: 300, returnTrip: false }), null);
  assert.equal(fuelCost({ km: NaN, kmPerLitre: 12, price: 300, returnTrip: false }), null);
});

test('number input and display', () => {
  assert.equal(parseNumber('12,500'), 12500);
  assert.equal(parseNumber('12.5'), 12.5);
  for (const bad of ['', '-5', 'abc', '1.2.3']) assert.ok(Number.isNaN(parseNumber(bad)));
  assert.equal(lkr(1234567), 'Rs 1,234,567');
});

test("one person's share of the costs", () => {
  const expenses = [
    { id: '1', title: 'Van', amount: 100, paidBy: FUND, sharedBy: ['a', 'b', 'c'] },
    { id: '2', title: 'Tea', amount: 50, paidBy: 'a', sharedBy: ['b'] },
  ];
  assert.deepEqual(['a', 'b', 'c', 'd'].map((id) => shareOf(id, expenses)), [34, 83, 33, 0]);
});
