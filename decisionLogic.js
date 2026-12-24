import {parseDate} from './validation.js';
import {toMinutes, parseCost} from './utils.js';


//support = yest votes count 1, maybe counts as half
//minus 40 if the activity costs more than the budget left
//minus up to 20 for the share of the budget it uses
//minus 30 if it clashes with something already accepted

const OVER_BUDGET_PENALTY = 40;
const BUDGET_SHARE_PENALTY = 20;
const CLASH_PENALTY = 30;

export function findClashes(proposal, accepted) {
    return accepted.filter(
        (other) =>
            other.id !== proposal.id && other.date === proposal.date && toMinutes(proposal.start) < toMinutes(other.end) && toMinutes(other.start) < toMinutes(proposal.end)
    );
}


export function countVotes(votes) {
    const counts = {yes: 0, maybe: 0, no: 0};
    Object.values(votes).forEach((v) => {
        counts[v] += 1;
    });
    return counts;
}


export function budgetLeft(accepted, perPerson) {
    return accepted.reduce((left, p) => left - p.cost, perPerson);
}

export function scoreProposal(proposal, accepted, members, perPerson) {
    const others = accepted.filter((p) => p.id !== proposal.id);
    const {yes, maybe} = countVotes(proposal.votes);
    const support = ((yes + maybe * 0.5) / members.length) * 100;
    const left = budgetLeft(others, perPerson);



    let costPenalty = 0;

    if (proposal.cost > left) {
        costPenalty = OVER_BUDGET_PENALTY;
    } else if (left > 0) {
        costPenalty = (proposal.cost / left) * BUDGET_SHARE_PENALTY;
    }


    const clashPenalty = findClashes(proposal,others).length > 0 ? CLASH_PENALTY  : 0;
    return Math.max(0, Math.round(support - costPenalty - clashPenalty));
}

export function whyNotAccept(proposal, accepted, members, perPerson) {
    if (countVotes(proposal.votes).yes <= members.length / 2) {
        return 'Needs a majority of yes votes';
    }
    if (findClashes(proposal, accepted).length > 0) {
        return 'Clashes with an accepted plan';
    }
    if (proposal.cost > budgetLeft(accepted, perPerson)) {
        return 'Costs more than the budget left';
    }
    return '';
}

export function checkForm(form, tripStart, tripEnd) {
    if (!form.name.trim()) {
        return 'Enter an activity name';
    }
    if (!parseDate(form.date)) {
        return 'Use a real date: YYYY-MM-DD';
    }
    if (form.date < tripStart || form.date > tripEnd) {
        return 'That date is outside the trip';
    }

    const start = toMinutes(form.start);
    const end = toMinutes(form.end);

    if (start === null || end === null) {
        return "Use 24-hour times like 09:30";
    }
    if (end <= start) {
        return 'End time must be after start time';
    }
    if (parseCost(form.cost) === null) {
        return 'Enter a cost like 25 or 0';
    }
    return '';
}