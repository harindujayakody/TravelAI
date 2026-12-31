import { t } from '../strings.ts';

/** Trip dates are saved as "2027-01-22/2027-01-24". Trips made before the calendar hold free text, which is shown as typed. */
export type Range = { start: string; end: string };

const DAY = 86_400_000;
const two = (n: number) => String(n).padStart(2, '0');
/** Month counts from 0, like Date. */
export const isoDay = (year: number, month: number, day: number) => `${year}-${two(month + 1)}-${two(day)}`;
export const today = (now = new Date()) => isoDay(now.getFullYear(), now.getMonth(), now.getDate());
export const parts = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);
  return { year, month: month - 1, day };
};
const between = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

export function parseRange(value: string): Range | null {
  const m = /^(\d{4}-\d\d-\d\d)\/(\d{4}-\d\d-\d\d)$/.exec(value);
  return m && m[1] <= m[2] && !Number.isNaN(Date.parse(m[1]) + Date.parse(m[2])) ? { start: m[1], end: m[2] } : null;
}

export const dayCount = ({ start, end }: Range) => between(start, end) + 1;

export function formatDates(value: string): string {
  const range = parseRange(value);
  if (!range) return value;
  const a = parts(range.start);
  const b = parts(range.end);
  const month = (p: typeof a) => t.dates.months[p.month];
  const last = `${b.day} ${month(b)} ${b.year}`;
  if (range.start === range.end) return last;
  if (a.year !== b.year) return t.dates.range(`${a.day} ${month(a)} ${a.year}`, last);
  return t.dates.range(a.month === b.month ? `${a.day}` : `${a.day} ${month(a)}`, last);
}

/** "In 22 days", "Day 2 of 3" and so on. Empty when the dates are free text or the trip is over. */
export function countdown(value: string, now = today()): string {
  const range = parseRange(value);
  if (!range || now > range.end) return '';
  const wait = between(now, range.start);
  if (wait > 1) return t.dates.inDays(wait);
  if (wait === 1) return t.dates.tomorrow;
  return t.dates.dayOf(1 - wait, dayCount(range));
}

/** The days of a month in weeks from Monday, with null for the gaps. */
export function monthGrid(year: number, month: number): (string | null)[] {
  const gap = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells = [...Array(gap).fill(null), ...Array.from({ length: days }, (_, i) => isoDay(year, month, i + 1))];
  return [...cells, ...Array((7 - (cells.length % 7)) % 7).fill(null)];
}

/** First tap sets the first day, the second sets the last day. An earlier day, or a third tap, starts again. */
export function pickDay(value: string, day: string, choosingEnd: boolean): string {
  const range = parseRange(value);
  return choosingEnd && range && day >= range.start ? `${range.start}/${day}` : `${day}/${day}`;
}

export type DayPart = 'morning' | 'day' | 'evening' | 'night';
export function dayPart(hour: number): DayPart {
  if (hour < 5 || hour >= 20) return 'night';
  return hour < 12 ? 'morning' : hour < 16 ? 'day' : 'evening';
}

/** "Dec to Apr" as month numbers from 0, going round the new year when needed. */
export function monthsOf(best = ''): number[] {
  const [from, to] = best.split(' to ').map((m) => t.dates.months.findIndex((name) => name.startsWith(m)));
  if (!best || from < 0 || !(to >= 0)) return [];
  return Array.from({ length: ((to - from + 12) % 12) + 1 }, (_, i) => (from + i) % 12);
}

/** The trip that is on now or comes next. Trips without dates come last, and past trips are left out. */
export function nextTrip<T extends { dates: string }>(trips: T[], now = today()): T | undefined {
  const start = (x: T) => parseRange(x.dates)?.start ?? '9999';
  return trips.filter((x) => (parseRange(x.dates)?.end ?? now) >= now).sort((a, b) => start(a).localeCompare(start(b)))[0];
}
