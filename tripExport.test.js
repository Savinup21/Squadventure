import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTripSummary } from './tripExport.js';
import { EMPTY_INFO } from './infoLogic.js';
import { DEMO_DATA } from './demoData.js';
import { KEYS } from './storageKeys.js';

const TRIP = {
  name: 'Beach Weekend',
  destination: 'Cape May',
  start: '2027-04-08',
  end: '2027-04-10',
  budgetCents: 100000,
  members: ['Ana', 'Ben'],
};

function summary(changes) {
  return buildTripSummary({
    trip: TRIP, activities: [], expenses: [], tasks: [], info: EMPTY_INFO, ...changes,
  });
}

test('the summary starts with the trip name, dates and travelers', () => {
  const lines = summary({}).split('\n');
  assert.equal(lines[0], 'Beach Weekend in Cape May');
  assert.equal(lines[1], '2027-04-08 to 2027-04-10 (3 days)');
  assert.equal(lines[2], 'Travelers: Ana, Ben');
});

test('a trip without a destination skips the "in" part', () => {
  const text = summary({ trip: { ...TRIP, destination: '' } });
  assert.equal(text.split('\n')[0], 'Beach Weekend');
});

test('an empty trip says so in every section', () => {
  const text = summary({});
  assert.ok(text.includes('Nothing planned yet'));
  assert.ok(text.includes('Everyone is even'));
  assert.ok(text.includes('No open tasks'));
  assert.ok(!text.includes('TRIP INFO'));
});

test('activities are grouped by day and sorted by time', () => {
  const activities = [
    { id: '1', name: 'Dinner', date: '2027-04-08', start: 1080, startText: '18:00', endText: '19:30' },
    { id: '2', name: 'Beach', date: '2027-04-08', start: 600, startText: '10:00', endText: '12:00' },
    { id: '3', name: 'Hike', date: '2027-04-09', start: 540, startText: '09:00', endText: '11:00' },
  ];
  const lines = summary({ activities }).split('\n');
  const start = lines.indexOf('ITINERARY');
  assert.deepEqual(lines.slice(start + 1, start + 6), [
    '2027-04-08',
    '  10:00-12:00 Beach',
    '  18:00-19:30 Dinner',
    '2027-04-09',
    '  09:00-11:00 Hike',
  ]);
});

test('the budget section shows spending and who pays whom', () => {
  const expenses = [{ id: '1', title: 'Hotel', cents: 30000, payer: 'Ana', sharedBy: ['Ana', 'Ben'] }];
  const text = summary({ expenses });
  assert.ok(text.includes('Budget: $1000.00'));
  assert.ok(text.includes('Spent: $300.00'));
  assert.ok(text.includes('Left: $700.00'));
  assert.ok(text.includes('Ben pays Ana $150.00'));
});

test('going over budget is called out', () => {
  const expenses = [{ id: '1', title: 'Boat', cents: 120000, payer: 'Ana', sharedBy: ['Ana'] }];
  assert.ok(summary({ expenses }).includes('Over budget by $200.00'));
});

test('only open tasks are listed', () => {
  const tasks = [
    { id: '1', title: 'Book hotel', assignee: 'Ana', due: '2027-03-01', done: true },
    { id: '2', title: 'Buy snacks', assignee: 'Ben', due: '2027-04-07', done: false },
  ];
  const text = summary({ tasks });
  assert.ok(text.includes('- Buy snacks (Ben, due 2027-04-07)'));
  assert.ok(!text.includes('Book hotel'));
});

test('trip info is included when it has been filled in', () => {
  const info = {
    ...EMPTY_INFO,
    meetingPlace: 'The porch',
    meetingTime: '09:00',
    hotelName: 'Seaside Inn',
    hotelPhone: '6095550142',
    phones: { Ana: '6095550101' },
  };
  const text = summary({ info });
  assert.ok(text.includes('Meet at: The porch at 09:00'));
  assert.ok(text.includes('Hotel: Seaside Inn'));
  assert.ok(text.includes('Hotel phone: (609) 555-0142'));
  assert.ok(text.includes('Ana: (609) 555-0101'));
  assert.ok(!text.includes('Ben:'));
});

test('the summary works on the demo data', () => {
  const text = buildTripSummary({
    trip: DEMO_DATA[KEYS.trip],
    activities: DEMO_DATA[KEYS.activities],
    expenses: DEMO_DATA[KEYS.expenses],
    tasks: DEMO_DATA[KEYS.tasks],
    info: DEMO_DATA[KEYS.info],
  });
  assert.ok(text.startsWith('Spring Break Beach Trip in Cape May, NJ'));
  assert.ok(text.includes('Spent: $645.25'));
  assert.ok(text.includes('- Buy groceries (Ben, due 2027-04-07)'));
  assert.ok(text.includes('Meet at: Front porch of the Seaside Inn at 09:00'));
});
