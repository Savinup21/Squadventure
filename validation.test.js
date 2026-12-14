import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDate, validateTrip } from './validation.js';

test('parseDate accepts a real date', () => {
    const date = parseDate('2027-04-08');
    assert.equal(date.toISOString().slice(0, 10), '2027-04-08');
});

test('parseDate rejects dates that do not exist', () => {
    assert.equal(parseDate('2027-02-30'), null);
    assert.equal(parseDate('2027-13-01'), null);
    assert.equal(parseDate('2027-00-10'), null);
});


test('parseDate knows about leap years', () => {
    assert.notEqual(parseDate('2028-02-29'), null);
    assert.equal(parseDate('2027-02-29'), null);
});


test('parseDate rejects the wrong format', () => {
    assert.equal(parseDate('04/08/2027'), null);
    assert.equal(parseDate('2027-4-8'), null);
    assert.equal(parseDate(''), null);
});


test('validateTrip accepts a good trip', () => {
  assert.deepEqual(validateTrip('Beach', '2027-04-08', '2027-04-10'), {});
});

test('a one day trip is fine', () => {
    assert.deepEqual(validateTrip('Beach', '2027-04-08', '2027-04-08'), {});
});

test('validateTrip asks for a name', () => {
    const errors = validateTrip('   ', '2027-04-08', '2027-04-10');
    assert.equal(errors.name, 'Enter a trip name');
});

test('validatetrip catches bad dates', () => {
    const errors = validateTrip('Beach', 'soon', '2027-02-30');
    assert.equal(errors.start, 'Use a real date: YYYY-MM-DD');
    assert.equal(errors.end, 'Use a real date: YYYY-MM-DD');
});

test('validateTTrip catches an end before the start', () => {
    const errors = validateTrip('Beach', '2027-04-10', '2027-04-08');
    assert.equal(errors.end, 'End date is before start date');
    assert.equal(errors.start, undefined);
});