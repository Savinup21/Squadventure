import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatMoney, parseAmount, splitCents, totalSpent, getBalances, getPayments,
} from './budgetMath.js';

test('formatMoney shows dollars and cents', () => {
    assert.equal(formatMoney(2450), '$24.50');
    assert.equal(formatMoney(5), '$0.05');
    assert.equal(formatMoney(0), '$0.00');
});

test('formatMoney puts the minus sign before the dollar sign', () => {
    assert.equal(formatMoney(-500), '-$5.00');
});

test('parseAmount reads normal amounts', () => {
    assert.equal(parseAmount('24.50'), 2450);
    assert.equal(parseAmount('24'), 2400); 
    assert.equal(parseAmount(' 7.5 '), 750);
});

test('parseAmount rejects bad amounts', () => {
    assert.equal(parseAmount('abc'), null);
    assert.equal(parseAmount('0'), null);
    assert.equal(parseAmount('-5'), null);
    assert.equal(parseAmount('12.345'), null);
    assert.equal(parseAmount(''), null);
});

test('parseAmount enforces the 100000 dollar limit', () => {
    assert.equal(parseAmount('100000'), 10000000);
    assert.equal(parseAmount('100000.01'), null);
});

test('splitCents gives the extra cents to the first people', () => {
    assert.deepEqual(splitCents(1000, 3), [334, 333, 333]);
    assert.deepEqual(splitCents(900, 3), [300, 300, 300]);
    assert.deepEqual(splitCents(1,3), [1, 0, 0]);
});


test('splitCents always adds up to the original cost', () => {
    for (let people = 1; people <= 7; people ++) {
        for (let cents = 0; cents <= 200; cents++) {
            const total = splitCents(cents, people).reduce((a, b) => a + b, 0)
            assert.equal(total, cents);
        }
    }
});

test('totalSpent adds up every expense', () => {
    assert.equal(totalSpent([]), 0);
    assert.equal(totalSpent([{cents: 1200}, {cents: 350}]), 1550);
});

const MEMBERS = ['Ana', 'Ben', 'Chris'];

test('getBalances for o one expense shared by everyone', () => {
    const expenses = [
        {payer: 'Ana', cents:3000, sharedBy: ['Ana', 'Ben', 'Chris']},
    ];
    assert.deepEqual(getBalances(MEMBERS, expenses), {
        Ana: 2000, Ben: -1000, Chris: -1000,
    });
});

test('getBalances handles a cost that does not split evenly', () => {
    const expenses = [
        {payer: 'Ana', cents: 1000, sharedBy: ['Ana', 'Ben', 'Chris']},
    ];
    assert.deepEqual(getBalances(MEMBERS, expenses), {
        Ana: 666, Ben: -333, Chris: -333,
    });
});

test('balances always add up to zero', () => {
    const expenses = [
        {payer: 'Ana', cents: 1001, sharedBy: ['Ana', 'Ben', 'Chris']},
        {payer:'Ben', cents: 2555, sharedBy: ['Ben', 'Chris'] },
        {payer: 'Chris', cents: 777, sharedBy: ['Ana', 'Chris']},
    ];
    const balances = getBalances(MEMBERS, expenses);
    const sum = Object.values(balances).reduce((a, b) => a + b, 0);
    assert.equal(sum, 0);
});

test('getBalances ignores people who share nothing', () => {
    const expenses = [{ payer: 'Ana', cents: 500, sharedBy: ['Ana'] }];
  assert.deepEqual(getBalances(MEMBERS, expenses), { Ana: 0, Ben: 0, Chris: 0 });
});


test('getPayments is empty when everyone is even', () => {
  assert.deepEqual(getPayments({ Ana: 0, Ben: 0 }), []);
});

test('getPayments makes two people pay the one who is owed', () => {
  const payments = getPayments({ Ana: 2000, Ben: -1000, Chris: -1000 });
  assert.deepEqual(payments, [
    { from: 'Ben', to: 'Ana', cents: 1000 },
    { from: 'Chris', to: 'Ana', cents: 1000 },
  ]);
});

test('getPayments lets one person pay several people', () => {
  const payments = getPayments({ Ana: -500, Ben: 300, Chris: 200 });
  assert.deepEqual(payments, [
    { from: 'Ana', to: 'Ben', cents: 300 },
    { from: 'Ana', to: 'Chris', cents: 200 },
  ]);
});

test('payments move exactly the money that is owed', () => {
  const balances = { Ana: 1234, Ben: -700, Chris: -300, Dee: -234 };
  const paid = getPayments(balances).reduce((sum, p) => sum + p.cents, 0);
  assert.equal(paid, 1234);
});