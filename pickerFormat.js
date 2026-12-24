function two(n) {
    return String(n).padStart(2, '0');
}

export function dateToText(date) {
    return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function timeToText(date) {
    return `${two(date.getHours())}:${two(date.getMinutes())}`;
}

export function textToDate(text, fallback = new Date()) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text || '');
    if (!match) return fallback;
    const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
    const date = new Date(year, month -1, day);
    const real = date.getFullYear() === year && date.getMonth() === month -1 && date.getDate() === day;
    return real ? date :  fallback;
}

export function textToTime(text, fallback = new Date()) {
    const match = /^(\d{2}):(\d{2})$/.exec(text || '');
    if (!match) return fallback;
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours > 23 || minutes > 59) return fallback;
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
}