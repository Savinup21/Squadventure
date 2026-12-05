export function parseDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const date = new Date(text + 'T00:00:00Z');
  if (isNaN(date.getTime())) return null;
  // rejects dates like 2027-02-30
  return date.toISOString().startsWith(text) ? date : null;
}

export function validateTrip(name, start, end) {
  const errors = {};
  const startDate = parseDate(start);
  const endDate = parseDate(end);

  if (!name.trim()) errors.name = 'Enter a trip name';
  if (!startDate) errors.start = 'Use a real date: YYYY-MM-DD';
  if (!endDate) errors.end = 'Use a real date: YYYY-MM-DD';
  if (startDate && endDate && endDate < startDate) {
    errors.end = 'End date is before start date';
  }
  return errors;
}