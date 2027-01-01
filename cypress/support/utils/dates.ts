const SRI_LANKA = 'Asia/Colombo';

// "2026-11-26", the format of the date filters.
export function todayInSriLanka(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: SRI_LANKA }).format(new Date());
}

// "26 Nov 2026, 09:42", the format of dates on the pages (SRS 2.5).
export function toSriLankaTime(utc: string): string {
  return new Date(utc).toLocaleString('en-GB', {
    timeZone: SRI_LANKA,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}
