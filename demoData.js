// Sample data so the whole app can be shown off in seconds.
// The shapes match exactly what each screen saves.
import { KEYS } from './storageKeys.js';

const MEMBERS = ['Ana', 'Ben', 'Chris', 'Dee'];

const TRIP = {
  name: 'Spring Break Beach Trip',
  destination: 'Cape May, NJ',
  start: '2027-04-08',
  end: '2027-04-10',
  budgetCents: 200000,
  members: MEMBERS,
};

const EXPENSES = [
  { id: 'demo-e1', title: 'Hotel deposit', cents: 48000, payer: 'Ana', sharedBy: MEMBERS },
  { id: 'demo-e2', title: 'Groceries', cents: 8650, payer: 'Ben', sharedBy: MEMBERS },
  { id: 'demo-e3', title: 'Mini golf', cents: 3600, payer: 'Chris', sharedBy: ['Ana', 'Chris', 'Dee'] },
  { id: 'demo-e4', title: 'Gas', cents: 4275, payer: 'Dee', sharedBy: MEMBERS },
];

// start and end are minutes after midnight, like the Plan tab saves them
const ACTIVITIES = [
  { id: 'demo-a1', name: 'Boardwalk breakfast', date: '2027-04-08', start: 540, end: 600, startText: '09:00', endText: '10:00' },
  { id: 'demo-a2', name: 'Beach volleyball', date: '2027-04-08', start: 660, end: 780, startText: '11:00', endText: '13:00' },
  { id: 'demo-a3', name: 'Lighthouse climb', date: '2027-04-09', start: 600, end: 690, startText: '10:00', endText: '11:30' },
  { id: 'demo-a4', name: 'Sunset cruise', date: '2027-04-09', start: 1080, end: 1200, startText: '18:00', endText: '20:00' },
  { id: 'demo-a5', name: 'Pack up and drive home', date: '2027-04-10', start: 600, end: 660, startText: '10:00', endText: '11:00' },
];

// cost is in cents, times are "HH:MM" text, like the Decide tab saves them
const PROPOSALS = [
  {
    id: 'demo-p1', name: 'Whale watching', date: '2027-04-09',
    start: '13:00', end: '15:00', cost: 4500,
    votes: { Ana: 'yes', Ben: 'yes', Chris: 'maybe', Dee: 'yes' },
  },
  {
    id: 'demo-p2', name: 'Escape room', date: '2027-04-09',
    start: '14:00', end: '15:30', cost: 3000,
    votes: { Ana: 'yes', Ben: 'no', Chris: 'maybe', Dee: 'no' },
  },
  {
    id: 'demo-p3', name: 'Bike rentals', date: '2027-04-10',
    start: '08:00', end: '10:00', cost: 2500,
    votes: { Ana: 'yes', Ben: 'yes', Chris: 'yes', Dee: 'maybe' },
  },
];

const POSTS = [
  { id: 'demo-n1', author: 'Ana', text: 'Meet on the porch at 9 on Thursday. Bring sunscreen!', time: '3/30/2027, 6:15:00 PM' },
];

const PACKING = [
  { id: 'demo-k1', name: 'Sunscreen', owner: 'Ben', done: true },
  { id: 'demo-k2', name: 'Beach towels', owner: 'Ana', done: false },
  { id: 'demo-k3', name: 'Phone charger', owner: 'Chris', done: true },
  { id: 'demo-k4', name: 'Board games', owner: 'Dee', done: false },
];

const BOOKINGS = [
  { id: 'demo-b1', name: 'Seaside Inn', number: 'SEA-48213', owner: 'Ana' },
];

const MEMORIES = [
  { id: 'demo-m1', author: 'Dee', text: 'The sunset cruise was unreal', rating: 5 },
  { id: 'demo-m2', author: 'Ben', text: 'Mini golf got way too competitive', rating: 4 },
];

const TASKS = [
  { id: 'demo-t1', title: 'Book the Seaside Inn', assignee: 'Ana', due: '2027-03-15', done: true },
  { id: 'demo-t2', title: 'Buy groceries', assignee: 'Ben', due: '2027-04-07', done: false },
  { id: 'demo-t3', title: 'Print the cruise tickets', assignee: 'Chris', due: '2027-04-05', done: false },
  { id: 'demo-t4', title: 'Make the road trip playlist', assignee: 'Dee', due: '2027-04-01', done: false },
];

// newest message first
const CHAT = [
  { id: 'demo-c2', author: 'Dee', text: 'I can drive!', time: '6:04 PM' },
  { id: 'demo-c1', author: 'Ben', text: 'Who is driving down?', time: '6:02 PM' },
];

const INFO = {
  meetingPlace: 'Front porch of the Seaside Inn',
  meetingTime: '09:00',
  hotelName: 'Seaside Inn',
  hotelAddress: '123 Beach Ave, Cape May, NJ',
  hotelPhone: '(609) 555-0142',
  phones: {
    Ana: '(609) 555-0101',
    Ben: '(609) 555-0102',
    Chris: '(609) 555-0103',
    Dee: '(609) 555-0104',
  },
};

export const DEMO_DATA = {
  [KEYS.trip]: TRIP,
  [KEYS.expenses]: EXPENSES,
  [KEYS.activities]: ACTIVITIES,
  [KEYS.proposals]: PROPOSALS,
  [KEYS.accepted]: ['demo-p1'],
  [KEYS.posts]: POSTS,
  [KEYS.packing]: PACKING,
  [KEYS.bookings]: BOOKINGS,
  [KEYS.memories]: MEMORIES,
  [KEYS.tasks]: TASKS,
  [KEYS.chat]: CHAT,
  [KEYS.info]: INFO,
};
