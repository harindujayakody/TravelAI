import type { Trip } from '../data/trips.ts';
import { t } from '../strings.ts';
import { formatDates } from './dates.ts';

/** The plan as plain text, for WhatsApp. Leaves out money, food notes and the personal list. */
export function tripSummary(trip: Trip): string {
  const names = trip.members.filter((m) => m.status === 'going').map((m) => m.name);
  const nameOf = (id: string) => trip.members.find((m) => m.id === id)?.name;
  const block = (title: string, lines: string[]) => (lines.length ? [`${title}\n${lines.join('\n')}`] : []);
  return [
    [trip.name, formatDates(trip.dates)].filter(Boolean).join('\n'),
    ...block(t.summary.going, names.length ? [names.join(', ')] : []),
    ...trip.days.flatMap((stops, i) => block(t.tour.day(i + 1), stops.map((s) => '- ' + [s.time, s.name, s.note].filter(Boolean).join(', ')))),
    ...block(t.home.items, trip.items.filter((i) => !i.mine).map((i) => `- ${i.name}${nameOf(i.who) ? ` (${nameOf(i.who)})` : ''}`)),
    ...block(t.home.notices, trip.notices.map((n) => `- ${n.text}`)),
    ...block(t.home.emergency, trip.emergency.phone ? [`${trip.emergency.name} ${trip.emergency.phone}`.trim()] : []),
  ].join('\n\n');
}
