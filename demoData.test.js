import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_DATA } from './demoData.js';
import { KEYS } from './storageKeys.js';
import { validateTrip } from './validation.js';
import { toMinutes } from './utils.js';
import { getBalances } from './budgetMath.js';
import { findClashes, whyNotAccept } from './decisionLogic.js';
import { validateInfo } from './infoLogic.js';

const trip = DEMO_DATA[KEYS.trip];
const perPerson = Math.floor(trip.budgetCents / trip.members.length);

test('the demo has data for every saved key', () => {
  assert.deepEqual(Object.keys(DEMO_DATA).sort(), Object.values(KEYS).sort());
});

test('the demo trip is valid', () => {
  assert.deepEqual(validateTrip(trip.name, trip.start, trip.end), {});
  assert.equal(new Set(trip.members).size, trip.members.length);
});

test('every list has unique ids', () => {
  Object.values(DEMO_DATA).forEach((value) => {
    if (!Array.isArray(value) || typeof value[0] !== 'object') return;
    const ids = value.map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length);
  });
});

test('expenses only use people on the trip and balance out', () => {
  const expenses = DEMO_DATA[KEYS.expenses];
  expenses.forEach((e) => {
    assert.ok(trip.members.includes(e.payer));
    e.sharedBy.forEach((m) => assert.ok(trip.members.includes(m)));
  });
  const balances = getBalances(trip.members, expenses);
  assert.equal(Object.values(balances).reduce((a, b) => a + b, 0), 0);
});

test('activities are inside the trip and the times agree', () => {
  DEMO_DATA[KEYS.activities].forEach((a) => {
    assert.ok(a.date >= trip.start && a.date <= trip.end);
    assert.equal(toMinutes(a.startText), a.start);
    assert.equal(toMinutes(a.endText), a.end);
    assert.ok(a.end > a.start);
  });
});

test('no two activities on the same day overlap', () => {
  const list = DEMO_DATA[KEYS.activities];
  list.forEach((a) => {
    list.forEach((b) => {
      if (a.id === b.id || a.date !== b.date) return;
      assert.ok(!(a.start < b.end && b.start < a.end));
    });
  });
});

test('accepted ideas exist and could really be accepted', () => {
  const proposals = DEMO_DATA[KEYS.proposals];
  const acceptedIds = DEMO_DATA[KEYS.accepted];
  const accepted = proposals.filter((p) => acceptedIds.includes(p.id));
  assert.equal(accepted.length, acceptedIds.length);

  accepted.forEach((p) => {
    const others = accepted.filter((o) => o.id !== p.id);
    assert.equal(whyNotAccept(p, others, trip.members, perPerson), '');
  });
});

test('the escape room idea clashes with the accepted whale watching', () => {
  const proposals = DEMO_DATA[KEYS.proposals];
  const whale = proposals.find((p) => p.id === 'demo-p1');
  const escape = proposals.find((p) => p.id === 'demo-p2');
  assert.equal(findClashes(escape, [whale]).length, 1);
});

test('tasks are due before the trip starts', () => {
  DEMO_DATA[KEYS.tasks].forEach((t) => {
    assert.ok(t.due <= trip.start);
    assert.ok(trip.members.includes(t.assignee));
  });
});

test('the demo info passes its own checks', () => {
  assert.deepEqual(validateInfo(DEMO_DATA[KEYS.info], trip.members), {});
});
