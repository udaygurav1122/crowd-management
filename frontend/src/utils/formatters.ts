export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '--';
  }
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function formatDwellDuration(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined || Number.isNaN(minutes)) {
    return '--';
  }
  const totalSeconds = Math.max(0, Math.round(minutes * 60));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}min ${String(secs).padStart(2, '0')}sec`;
}

export function formatTableDwell(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined || Number.isNaN(minutes)) {
    return '--';
  }
  const totalMins = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function formatTimeOnly(
  localStr: string | null | undefined,
  utcMillis: number | null | undefined
): string {
  if (!localStr && !utcMillis) {
    return '--';
  }
  if (utcMillis) {
    return new Date(utcMillis).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }
  if (localStr) {
    const parsed = new Date(localStr);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    }
    return localStr;
  }
  return '--';
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function calculatePercentDelta(
  current: number | null,
  previous: number | null
): { percent: number; direction: 'up' | 'down' | 'flat' } | null {
  if (
    current === null ||
    previous === null ||
    previous <= 0 ||
    Number.isNaN(current) ||
    Number.isNaN(previous)
  ) {
    return null;
  }
  const diff = ((current - previous) / previous) * 100;
  const rounded = Math.round(Math.abs(diff));
  if (rounded === 0) {
    return { percent: 0, direction: 'flat' };
  }
  return {
    percent: rounded,
    direction: diff > 0 ? 'up' : 'down',
  };
}
