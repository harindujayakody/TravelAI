import type { Expense } from '@/lib/money';

export type Status = 'going' | 'maybe' | 'no';
export type Member = {
  id: string;
  /** Empty for people added by name only. */
  userId: string | null;
  name: string;
  status: Status;
  organiser: boolean;
  onBoard: boolean;
  former: boolean;
  sharesCosts: boolean;
};
export type Stop = { id: string; placeId?: string; name: string; time: string; note?: string };
export type Category = 'transport' | 'stay' | 'food' | 'tickets';
export type Notice = { id: string; text: string; by: string; pinned: boolean };
/** `who` is a member id, or empty when nobody has it yet. Items marked `mine` are the owner's own list. */
export type Item = { id: string; name: string; who: string; packed: boolean; mine: boolean };

/** Everything about a trip that is kept on this phone only. */
export type Details = {
  noShare: string[];
  due: number;
  collected: Record<string, number>;
  budget: Record<Category, number>;
  expenses: Expense[];
  /** Newest first. Money edits and deletions stay visible here. */
  history: { id: string; at: number; text: string }[];
  notices: Notice[];
  items: Item[];
  days: Stop[][];
  emergency: { name: string; phone: string };
  food: Record<string, string>;
};

export type Trip = Details & { id: string; name: string; dates: string; photoId: string; members: Member[] };

export const emptyDetails: Details = {
  noShare: [],
  due: 0,
  collected: {},
  budget: { transport: 0, stay: 0, food: 0, tickets: 0 },
  expenses: [],
  history: [],
  notices: [],
  items: [],
  days: [[]],
  emergency: { name: '', phone: '' },
  food: {},
};

/** Someone in the money records can't be removed, or the balances would lose their name. */
export function inMoney(trip: Details, id: string) {
  return !!trip.collected[id] || trip.expenses.some((e) => e.paidBy === id || e.sharedBy.includes(id));
}
