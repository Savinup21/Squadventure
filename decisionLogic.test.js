
import test from 'node:test';
import assert from 'node:assert/strict';
import {
    findClashes, countVotes, budgetLeft, scoreProposal, whyNotAccept, checkForm,
} from './decisionLogic.js';

const MEMBERS = ['Ana', 'Ben', 'Chris'];
const PER_PERSON = 50000;


function idea(id, date, start, end, cost, votes = {}) {
    return {
        id, name: id, date, start, end, cost, votes
    };
}

const ALL_YES = {Ana: 'yes', Ben: 'yes', Chris: 'yes'};



//All tests

test('overlapping ideas on the same day clash', () => {
    const beach = idea('beach', '2027-04-08', '10:00', '12:00', 0);
    const lunch = idea('lunch', '2027-04-08', '11:00', '13:00', 0);
    assert.deepEqual(findClashes(lunch, [beach]), [beach]);
});


test('ideas that only touch do not clash', () => {
    const beach = idea('beach', '2027-04-08', '10:00', '11:00', 0);
    const lunch = idea('lunch', '2027-04-08', '11:00', '12:00', 0);
    assert.equal(findClashes(lunch, [beach]).length, 0);
});

test('ideas on different days do not clash', () => {
    const beach = idea('beach', '2027-04-08', '10:00', '12:00', 0);
    const hike = idea('hike', '2027-04-09', '10:00', '12:00', 0);
    assert.equal(findClashes(hike, [beach]).length, 0);
});


test('an idea inside a longer one clashes', () => {
    const day = idea('day', '2027-04-08', '09:00', '17:00', 0);
    const lunch = idea('lunch', '2027-04-08', '12:00', '13:00', 0);
    assert.equal(findClashes(lunch, [day]).length, 1);
});

test('an idea never clashes with itself', () => {
    const beach = idea('beach', '2027-04-08', '10:00', '12:00', 0);
    assert.equal(findClashes(beach, [beach]).length, 0);
});

test('countVotes starts at zero', () => {
    assert.deepEqual(countVotes({}), {yes: 0, maybe: 0, no: 0});
});

test('countVotes counts each kind of vote', () => {
    const votes = {Ana: 'yes', Ben: 'maybe', Chris: 'yes', Dee: 'no'};
    assert.deepEqual(countVotes(votes), {yes: 2, maybe: 1, no: 1});
});



test('budgetLeft with nothing accepted is the whole budget', () => {
    assert.equal(budgetLeft([], PER_PERSON), 50000);
});

test('budgetLeft subtracts every accepted cost', () => {
    const accepted = [idea('a', 'd', '10:00', '11:00', 12000), idea('b', 'd', '12:00', '13:00', 8000)];
    assert.equal(budgetLeft(accepted, PER_PERSON), 30000);
});

// ------scoreProposal-----

test('a free idea everyone likes scores 100', () => {
    const free = idea('free', '2027-04-08', '10:00', '11:00', 0, ALL_YES);
    assert.equal(scoreProposal(free, [], MEMBERS, PER_PERSON), 100);
});

test('maybe votes count as half of a yes', () => {
    const votes = {Ana: 'yes', Ben: 'maybe', Chris: 'maybe'};
    const maybeIdea = idea('m', '2027-04-08', '10:00', '11:00', 0, votes);
    assert.equal(scoreProposal(maybeIdea, [], MEMBERS, PER_PERSON), 67);
});

test('cost takes points off in proportion to the budget left', () => {
    const dinner = idea('dinner', '2027-04-08', '18:00', '20:00', 25000, ALL_YES);
    assert.equal(scoreProposal(dinner, [], MEMBERS, PER_PERSON), 90);
});

test('going over budget takes 40 points off', () => {
    const trip = idea('trip', '2027-04-08', '10:00', '11:00', 60000, ALL_YES);
    assert.equal(scoreProposal(trip, [], MEMBERS, PER_PERSON), 60);
});

test('a clash takes 30 points off', () => {
    const beach = idea('beach', '2027-04-08', '10:00', '12:00', 0, ALL_YES);
    const lunch = idea('lunch', '2027-04-08', '11:00', '13:00', 0, ALL_YES);
    assert.equal(scoreProposal(lunch, [beach], MEMBERS, PER_PERSON), 70);
});

test('the score never goes below zero', () => {
    const beach = idea('beach', '2027-04-08', '10:00', '12:00', 0, ALL_YES);
    const bad = idea('bad', '2027-04-08', '11:00', '13:00', 60000, {Ana: 'no'});
    assert.equal(scoreProposal(bad, [beach], MEMBERS, PER_PERSON), 0);
});

test('an accepted idea is not scored against itself', () => {
    const dinner = idea('dinner', '2027-04-08', '18:00', '20:00', 25000, ALL_YES);
    const before = scoreProposal(dinner, [], MEMBERS, PER_PERSON);
    const after = scoreProposal(dinner, [dinner], MEMBERS, PER_PERSON);
    assert.equal(after, before);
});

test('one yes out of three is not a majority', () => {
    const weak = idea('weak', '2027-04-08', '10:00', '11:00', 0, {Ana: 'yes'});
    assert.equal(whyNotAccept(weak, [], MEMBERS, PER_PERSON), 'Needs a majority of yes votes');
});

test('exactly half is not a majority', () => {
    const four = ['Ana', 'Ben', 'Chris', 'Dee'];
    const half = idea('half', '2027-04-08', '10:00', '11:00', 0, {Ana: 'yes', Ben: 'yes'});
    assert.equal(whyNotAccept(half, [], four, PER_PERSON), 'Needs a majority of yes votes');
});

test('a clash blocks accepting', () => {
    const beach = idea('beach', '2027-04-08', '10:00', '12:00', 0, ALL_YES);
    const lunch = idea('lunch', '2027-04-08', '11:00', '13:00', 0, ALL_YES);
    assert.equal(whyNotAccept(lunch, [beach], MEMBERS, PER_PERSON), 'Clashes with an accepted plan');
});