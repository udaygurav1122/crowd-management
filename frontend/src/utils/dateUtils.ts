/**
 * Date and UTC range utilities for Kloudspot analytics APIs.
 * All Kloudspot endpoints expect `fromUtc` and `toUtc` in UTC epoch milliseconds.
 */

export function formatDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isTodayDateString(dateStr: string): boolean {
  return dateStr === formatDateInput(new Date());
}

function getTimeZoneOffsetMillis(date: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = dtf.formatToParts(date);
  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== 'literal') {
      map[p.type] = Number(p.value);
    }
  }
  const hour = map.hour === 24 ? 0 : map.hour;
  const asUtc = Date.UTC(
    map.year,
    map.month - 1,
    map.day,
    hour,
    map.minute,
    map.second
  );
  return asUtc - date.getTime();
}

export function getDayUtcRange(
  dateStr: string,
  timeZone?: string
): { fromUtc: number; toUtc: number } {
  const [year, month, day] = dateStr.split('-').map(Number);

  if (timeZone) {
    try {
      const approxStart = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
      const offsetStart = getTimeZoneOffsetMillis(approxStart, timeZone);
      const fromUtc = approxStart.getTime() - offsetStart;

      const approxEnd = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999));
      const offsetEnd = getTimeZoneOffsetMillis(approxEnd, timeZone);
      const toUtc = approxEnd.getTime() - offsetEnd;

      return { fromUtc, toUtc };
    } catch {
      // Fallback to browser local timezone if an invalid IANA zone is returned.
    }
  }

  const start = new Date(year, month - 1, day, 0, 0, 0, 0);
  const end = new Date(year, month - 1, day, 23, 59, 59, 999);
  return {
    fromUtc: start.getTime(),
    toUtc: end.getTime(),
  };
}

export function getPreviousDayDateString(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  d.setDate(d.getDate() - 1);
  return formatDateInput(d);
}

export function formatDisplayDate(dateStr: string): string {
  if (isTodayDateString(dateStr)) {
    return 'Today';
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatHourLabel(utcMillis: number, localStr?: string): string {
  if (localStr) {
    const timeMatch = localStr.match(/(\d{1,2}:\d{2})/);
    if (timeMatch) {
      return timeMatch[1];
    }
  }
  const d = new Date(utcMillis);
  const hours = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${mins}`;
}
