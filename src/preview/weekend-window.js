const MOSCOW = 'Europe/Moscow';

function moscowParts(date) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: MOSCOW,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  });

  const parts = Object.fromEntries(formatter.formatToParts(date).map((p) => [p.type, p.value]));

  return { iso: `${parts.year}-${parts.month}-${parts.day}`, weekday: parts.weekday };
}

function addDays(date, days) {
  return new Date(date.getTime() + days * 86400000);
}

export function weekendWindow(now = new Date()) {
  const from = moscowParts(now);
  const to = moscowParts(addDays(now, 6));

  return { timeZone: MOSCOW, fromIso: from.iso, fromWeekday: from.weekday, toIso: to.iso, toWeekday: to.weekday };
}
