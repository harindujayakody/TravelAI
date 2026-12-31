import type { Expense } from '@/lib/money';
import { FUND } from '@/lib/money';

export type Status = 'going' | 'maybe' | 'no';
export type Member = { id: string; name: string; status: Status; organiser?: boolean; sharesCosts: boolean };
export type Stop = { id: string; placeId?: string; name: string; time: string };
export type Category = 'transport' | 'stay' | 'food' | 'tickets';

export type Trip = {
  id: string;
  name: string;
  dates: string;
  photoId: string;
  members: Member[];
  due: number;
  collected: Record<string, number>;
  budget: Record<Category, number>;
  expenses: Expense[];
  notices: { id: string; text: string; by: string; pinned: boolean }[];
  items: { id: string; name: string; who: string; packed: boolean }[];
  boarded: string[];
  days: Stop[][];
  emergency?: { name: string; phone: string };
};

export const ME = 'amaya';

const everyone = ['amaya', 'kamal', 'nadeesha', 'tharindu', 'fathima', 'suresh', 'dilani'];

// Made-up sample data, replaced by Supabase in Phase 1.
export const sampleTrips: Trip[] = [
  {
    id: 'ella',
    name: 'Ella long weekend',
    dates: '22 to 24 January 2027',
    photoId: 'ella',
    members: [
      { id: 'amaya', name: 'Amaya', status: 'going', organiser: true, sharesCosts: true },
      { id: 'kamal', name: 'Kamal', status: 'going', sharesCosts: true },
      { id: 'nadeesha', name: 'Nadeesha', status: 'going', sharesCosts: true },
      { id: 'tharindu', name: 'Tharindu', status: 'going', sharesCosts: true },
      { id: 'fathima', name: 'Fathima', status: 'going', sharesCosts: true },
      { id: 'suresh', name: 'Suresh', status: 'going', sharesCosts: true },
      { id: 'dilani', name: 'Dilani', status: 'maybe', sharesCosts: true },
      { id: 'ruwan', name: 'Ruwan', status: 'no', sharesCosts: true },
    ],
    due: 25000,
    collected: { amaya: 25000, kamal: 25000, nadeesha: 25000, tharindu: 25000, suresh: 25000, fathima: 15000 },
    budget: { transport: 60000, stay: 72000, food: 42000, tickets: 14000 },
    expenses: [
      { id: 'e1', title: 'Van advance', amount: 30000, paidBy: FUND, sharedBy: everyone },
      { id: 'e2', title: 'Guesthouse deposit', amount: 36000, paidBy: FUND, sharedBy: everyone },
      { id: 'e3', title: 'Snacks and water', amount: 8450, paidBy: 'kamal', sharedBy: everyone },
    ],
    notices: [
      { id: 'n1', text: 'Van leaves Fort Station at 5:30 am sharp. Please be there by 5:15.', by: 'Amaya', pinned: true },
      { id: 'n2', text: 'It gets cold at night in Ella, so bring a jacket.', by: 'Amaya', pinned: false },
    ],
    items: [
      { id: 'i1', name: 'Speaker', who: 'Kamal', packed: true },
      { id: 'i2', name: 'First aid kit', who: 'Nadeesha', packed: false },
      { id: 'i3', name: 'Cooler box', who: 'Suresh', packed: false },
    ],
    boarded: [],
    days: [
      [
        { id: 's1', name: 'Fort Railway Station, Colombo', time: '5:30 am' },
        { id: 's2', placeId: 'kandy', name: 'Temple of the Tooth', time: '10:00 am' },
        { id: 's3', placeId: 'tea', name: 'Tea country', time: '2:30 pm' },
      ],
      [{ id: 's4', placeId: 'ella', name: 'Nine Arches Bridge', time: '9:00 am' }],
      [],
    ],
    emergency: { name: 'Amaya', phone: '070 000 0000' },
  },
];

export function newTrip(name: string, dates: string): Trip {
  return {
    id: 't' + Date.now(),
    name,
    dates,
    photoId: 'mirissa',
    members: [{ id: ME, name: 'Amaya', status: 'going', organiser: true, sharesCosts: true }],
    due: 0,
    collected: {},
    budget: { transport: 0, stay: 0, food: 0, tickets: 0 },
    expenses: [],
    notices: [],
    items: [],
    boarded: [],
    days: [[]],
  };
}
