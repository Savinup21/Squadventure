export function toMinutes(text) {
    const valid = /^([01]\d|2[0-3]):[0-5]\d$/.test(text);
    if (! valid) {
        return null;
    }
    const parts = text.split(':');
    return Number(parts[0] * 60 + Number(parts[1]));
}

export function parseCost(text) {
    const clean = text.trim();
    if (!/^\d+(\.\d{1,2})?$/.test(clean)) {
        return null;
    }
    const cents = Math.round(Number(clean) * 100)
    if (cents > 1000000) {
        return null;
    }
    return cents;
}



export function money(cents) {
    return '$' + (cents / 100).toFixed(2);
}