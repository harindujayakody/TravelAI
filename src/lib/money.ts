// All amounts are whole Sri Lankan rupees.
export type PayerId = string; // a member id, or FUND
export const FUND = 'fund';

export type Expense = {
  id: string;
  title: string;
  amount: number;
  paidBy: PayerId;
  sharedBy: string[];
};

export type Transfer = { from: PayerId; to: PayerId; amount: number };

/** Splits an amount so the shares always add up to the exact total. */
export function split(amount: number, people: string[]): Record<string, number> {
  const base = Math.floor(amount / people.length);
  const extra = amount - base * people.length;
  return Object.fromEntries(people.map((id, i) => [id, base + (i < extra ? 1 : 0)]));
}

/** Positive: is owed money. Negative: owes money. The trip fund counts as one party, so the total is zero. */
export function balances(collected: Record<string, number>, expenses: Expense[]): Record<PayerId, number> {
  const net: Record<PayerId, number> = { [FUND]: 0 };
  const add = (id: PayerId, amount: number) => {
    net[id] = (net[id] ?? 0) + amount;
  };
  for (const [id, amount] of Object.entries(collected)) {
    add(id, amount);
    add(FUND, -amount);
  }
  for (const e of expenses) {
    add(e.paidBy, e.amount);
    for (const [id, share] of Object.entries(split(e.amount, e.sharedBy))) add(id, -share);
  }
  return net;
}

/** What one person has used up: their part of every expense they share. */
export function shareOf(id: string, expenses: Expense[]) {
  return sum(expenses.filter((e) => e.sharedBy.includes(id)).map((e) => split(e.amount, e.sharedBy)[id]));
}

export function settle(net: Record<PayerId, number>): Transfer[] {
  const byId = Object.entries(net).map(([id, amount]) => ({ id, amount }));
  const owing = byId.filter((p) => p.amount < 0).sort((a, b) => a.amount - b.amount);
  const owed = byId.filter((p) => p.amount > 0).sort((a, b) => b.amount - a.amount);
  const transfers: Transfer[] = [];
  let i = 0;
  let j = 0;
  while (i < owing.length && j < owed.length) {
    const amount = Math.min(-owing[i].amount, owed[j].amount);
    transfers.push({ from: owing[i].id, to: owed[j].id, amount });
    owing[i].amount += amount;
    owed[j].amount -= amount;
    if (owing[i].amount === 0) i++;
    if (owed[j].amount === 0) j++;
  }
  return transfers;
}

export function sum(values: number[]) {
  return values.reduce((a, b) => a + b, 0);
}

export function fuelCost(input: { km: number; kmPerLitre: number; price: number; returnTrip: boolean }) {
  const { km, kmPerLitre, price, returnTrip } = input;
  if (![km, kmPerLitre, price].every((n) => Number.isFinite(n) && n > 0)) return null;
  const totalKm = returnTrip ? km * 2 : km;
  const litres = totalKm / kmPerLitre;
  return { totalKm, litres, cost: Math.round(litres * price) };
}

/** Reads "12,500" as 12500. Returns NaN for anything that is not a plain positive number. */
export function parseNumber(text: string) {
  const clean = text.replace(/[,\s]/g, '');
  return /^\d+(\.\d+)?$/.test(clean) ? Number(clean) : NaN;
}

export function lkr(amount: number) {
  return 'Rs ' + String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
