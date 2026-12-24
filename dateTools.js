const MS_PER_DAY = 86400000;

export function todayText(now = new Date()) {
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
} 


export function daysBetween(fromText, toText) {
    const from = new Date(fromText + 'T00:00:00Z');
    const to = new Date(toText + 'T00:00:00Z');
    return Math.round((to - from) / MS_PER_DAY);
}

export function tripLength(start, end) {
    const days = daysBetween(start, end) + 1;
    return Number.isNaN(days) ? 0 : days;
}

export function countdownText(start, end, today = todayText()) {
    if (today > end) return 'This trip is over';
    if (today >= start) return 'This is happening now';
    const days = daysBetween(today, start);
    if (days === 1) return 'Trip starts tomorrow';
    return `Trip starts in ${days} days`;
}