import {formatMoney, getBalances, getPayments, totalSpent} from './budgetMath.js';
import {tripLength} from './dateTools.js';
import {formatPhone} from './infoLogic.js';

function itineraryLines(activities) {
    if (activities.length === 0) {
        return ['Nothing planned yet'];
    }

    const sorted = [...activities].sort(
        (a, b) => a.date.localeCompare(b.date) || a.start - b.start
    );

    const lines = [];
    let lastDate = '';
    sorted.forEach((a) => {
        if (a.date !== lastDate) {
            lines.push(a.date);
            lastDate = a.date;
        }
        lines.push(`  ${a.startText}-${a.endText} ${a.name}`);
    });
    return lines;
}

function budgetLines(trip, expenses) {
    const spent = totalSpent(expenses);
    const left = trip.budgetCents - spent;
    const  lines = [
        `Budget: ${formatMoney(trip.budgetCents)}`,
        `Spent: ${formatMoney(spent)}`,
        left < 0 ? `Over budget by ${formatMoney(-left)}` : `Left: ${formatMoney(left)}`,
    ];

    const payments = getPayments(getBalances(trip.members, expenses));
    if (payments.length === 0) {
        lines.push('Everyone is even');
    }
    payments.forEach((p) => {
        lines.push(`${p.from} pays ${p.to} ${formatMoney(p.cents)}`);
    });
    return lines;
}

function taskLines(tasks) {
    const open = tasks.filter((t) => !t.done);
    if (open.length === 0) {
        return ['No open tasks'];
    }
    return open.map((t) => `- ${t.title} (${t.assignee}, due ${t.due})`);
}

function infoLines(info, members) {
    const lines = [];
    if (info.meetingPlace) {
        const time = info.meetingTime ? ` at ${info.meetingTime}` : '';
        lines.push(`Meet at: ${info.meetingPlace}${time}`);
    }

    if (info.hotelName) {
        lines.push(`Hotel: ${info.hotelName}`);
    }
    if (info.hotelAddress) {
        lines.push(`Address: ${info.hotelAddress}`);
    }
    if(info.hotelPhone) {
        lines.push(`Hotel phone: ${formatPhone(info.hotelPhone)}`);
    }

    members.forEach((member) => {
        if (info.phones[member]) {
            lines.push(`${member}: ${formatPhone(info.phones[member])}`);
        }
    });
    return lines;

}

export function buildTripSummary({trip, activities, expenses, tasks, info}) {
    const place = trip.destination ?  ` in ${trip.destination}` : '';
    const days = tripLength(trip.start, trip.end);

    const lines = [
        `${trip.name}${place}`,
        `${trip.start} to ${trip.end} (${days} days)`,
        `Travelers: ${trip.members.join(', ')}`,
        '',
        'ITINERARY',
        ...itineraryLines(activities),
        '',
        'BUDGET',
        ...budgetLines(trip, expenses),
        '',
        'OPEN TASKS',
        ...taskLines(tasks),
    ];

    const details = infoLines(info, trip.members);
    if (details.length > 0) {
        lines.push('', 'TRIP INFO', ...details);
    }
    return lines.join('\n');
}