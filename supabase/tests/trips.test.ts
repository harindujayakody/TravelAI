import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { testDb } from './db.ts';

let t: Awaited<ReturnType<typeof testDb>>;
let amaya: string, kamal: string, outsider: string, trip: string, code: string;

const members = (uid: string, id = trip) => t.as(uid, 'select * from members where trip_id = $1 order by created_at, name', [id]);
const denied = (p: Promise<unknown>) => assert.rejects(p, /permission denied|row-level security/);

before(async () => {
  t = await testDb();
  [amaya, kamal, outsider] = [await t.addUser(), await t.addUser(), await t.addUser()];
  trip = (await t.as(amaya, `select create_trip('Ella', 'January', 'Amaya') id`))[0].id;
  code = (await t.as(amaya, 'select code from invites'))[0].code;
  await t.as(amaya, `insert into members (trip_id, name) values ($1, 'Seeya')`, [trip]);
  await t.as(amaya, `insert into members (trip_id, name) values ($1, 'Kamal')`, [trip]);
});

test('visitors and outsiders see and change nothing', async () => {
  for (const table of ['trips', 'members', 'invites']) {
    await denied(t.as(null, `select * from ${table}`));
    assert.equal((await t.as(outsider, `select * from ${table}`)).length, 0);
  }
  await denied(t.as(null, `select create_trip('x', '', 'x')`));
  await denied(t.as(null, `select * from invite_preview($1)`, [code]));
  await denied(t.as(outsider, `insert into members (trip_id, name) values ($1, 'Spy')`, [trip]));
  assert.equal((await t.as(outsider, `update trips set name = 'x' returning id`)).length, 0);
  assert.equal((await t.as(outsider, `update members set name = 'x' returning id`)).length, 0);
  assert.equal((await t.as(outsider, `delete from trips returning id`)).length, 0);
  await assert.rejects(t.as(outsider, `select reset_invite($1)`, [trip]), /organisers only/);
  assert.equal((await t.as(outsider, `select * from invite_preview('wrong')`)).length, 0);
  await assert.rejects(t.as(outsider, `select join_trip('wrong', 'Spy')`), /invite not found/);
});

test('an invited person can take the place saved under their name', async () => {
  const [preview] = await t.as(kamal, 'select * from invite_preview($1)', [code]);
  assert.equal(preview.name, 'Ella');
  assert.equal(preview.joined, false);
  assert.deepEqual(preview.open_names.map((n: { name: string }) => n.name), ['Kamal', 'Seeya']);
  await t.as(kamal, 'select join_trip($1, $2, $3)', [code, 'Kamal', preview.open_names[0].id]);
  assert.equal((await members(kamal)).length, 3);
  await assert.rejects(t.as(outsider, 'select join_trip($1, $2, $3)', [code, 'Spy', preview.open_names[0].id]), /already taken/);
  await t.as(kamal, 'select join_trip($1, $2)', [code, 'Kamal again']);
  assert.equal((await members(kamal)).length, 3);
});

test('a member edits only themselves', async () => {
  assert.equal((await t.as(kamal, `update members set status = 'going' returning name`)).length, 1);
  assert.equal((await t.as(kamal, `update trips set name = 'x' returning id`)).length, 0);
  assert.equal((await t.as(kamal, 'select * from invites')).length, 0);
  await denied(t.as(kamal, `update members set role = 'organiser' where user_id = $1`, [kamal]));
  await denied(t.as(kamal, `update members set user_id = null`));
  await denied(t.as(kamal, `insert into members (trip_id, name) values ($1, 'Friend')`, [trip]));
  assert.equal((await t.as(kamal, `delete from members where name = 'Seeya' returning id`)).length, 0);
});

test('an organiser manages others but cannot leave the trip without one', async () => {
  assert.equal((await t.as(amaya, `update members set on_board = true where name = 'Seeya' returning id`)).length, 1);
  assert.equal((await t.as(amaya, 'delete from members where user_id = $1 returning id', [amaya])).length, 0);
  await denied(t.as(amaya, `insert into members (trip_id, name, user_id) values ($1, 'Forced', $2)`, [trip, outsider]));
});

test('a new invite link stops the old one', async () => {
  const [{ reset_invite: fresh }] = await t.as(amaya, 'select reset_invite($1)', [trip]);
  assert.notEqual(fresh, code);
  await assert.rejects(t.as(outsider, `select join_trip($1, 'Late')`, [code]), /invite not found/);
  code = fresh;
});

test('deleting an account hands the trip over and removes the name', async () => {
  const solo = (await t.as(amaya, `select create_trip('Solo', '', 'Amaya') id`))[0].id;
  await t.as(amaya, 'select delete_account()');
  assert.equal((await t.db.query('select 1 from auth.users where id = $1', [amaya])).rows.length, 0);
  assert.equal((await t.db.query('select 1 from trips where id = $1', [solo])).rows.length, 0);
  const people = await members(kamal);
  assert.equal(people.find((m) => m.user_id === kamal)?.role, 'organiser');
  assert.ok(people.some((m) => m.name === 'Former member' && m.former));
  assert.ok(!people.some((m) => m.name === 'Amaya'));
  const [preview] = await t.as(outsider, 'select * from invite_preview($1)', [code]);
  assert.deepEqual(preview.open_names.map((n: { name: string }) => n.name), ['Seeya']);
});
