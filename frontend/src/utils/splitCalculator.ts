// All inputs/outputs in PAISE (integer).
import { toPaise } from './currency';

export type SplitMethod = 'EQUAL' | 'SHARES' | 'PERCENT' | 'EXACT';

export interface SplitInput {
  method: SplitMethod;
  totalPaise: number;
  participants: string[]; // userIds
  values?: Record<string, number>; // shares | percent | exact(rupees)
}

export interface SplitResult {
  splits: { userId: string; amount: number }[]; // amount in paise
  remainingPaise: number; // 0 when valid
  valid: boolean;
  error?: string;
}

export function calculateSplit(input: SplitInput): SplitResult {
  const { method, totalPaise, participants, values = {} } = input;
  if (participants.length === 0)
    return { splits: [], remainingPaise: totalPaise, valid: false, error: 'Add tentmates' };
  if (totalPaise <= 0)
    return { splits: [], remainingPaise: 0, valid: false, error: 'Enter an amount' };

  if (method === 'EQUAL') {
    const per = Math.floor(totalPaise / participants.length);
    const leftover = totalPaise - per * participants.length;
    const splits = participants.map((u, i) => ({
      userId: u,
      amount: per + (i < leftover ? 1 : 0),
    }));
    return { splits, remainingPaise: 0, valid: true };
  }

  if (method === 'SHARES') {
    const totalShares = participants.reduce((s, u) => s + (values[u] ?? 0), 0);
    if (totalShares <= 0)
      return { splits: [], remainingPaise: totalPaise, valid: false, error: 'Assign shares' };
    let assigned = 0;
    const splits = participants.map((u, i) => {
      const share = values[u] ?? 0;
      const raw = Math.floor((share / totalShares) * totalPaise);
      assigned += raw;
      return { userId: u, amount: raw };
    });
    // distribute rounding remainder to first participants with non-zero shares
    let rem = totalPaise - assigned;
    for (let i = 0; rem > 0 && i < splits.length; i++) {
      if ((values[splits[i].userId] ?? 0) > 0) {
        splits[i].amount += 1;
        rem -= 1;
      }
    }
    return { splits, remainingPaise: 0, valid: true };
  }

  if (method === 'PERCENT') {
    const totalPct = participants.reduce((s, u) => s + (values[u] ?? 0), 0);
    if (Math.abs(totalPct - 100) > 0.01) {
      return {
        splits: participants.map((u) => ({
          userId: u,
          amount: Math.round(((values[u] ?? 0) / 100) * totalPaise),
        })),
        remainingPaise: Math.round(((100 - totalPct) / 100) * totalPaise),
        valid: false,
        error: `${totalPct.toFixed(1)}% of 100%`,
      };
    }
    let assigned = 0;
    const splits = participants.map((u, i) => {
      const amt = i === participants.length - 1
        ? totalPaise - assigned
        : Math.round(((values[u] ?? 0) / 100) * totalPaise);
      assigned += amt;
      return { userId: u, amount: amt };
    });
    return { splits, remainingPaise: 0, valid: true };
  }

  // EXACT — values are in RUPEES
  let sumPaise = 0;
  const splits = participants.map((u) => {
    const p = toPaise(values[u] ?? 0);
    sumPaise += p;
    return { userId: u, amount: p };
  });
  const rem = totalPaise - sumPaise;
  if (rem !== 0) {
    return { splits, remainingPaise: rem, valid: false, error: rem > 0 ? 'Under-allocated' : 'Over-allocated' };
  }
  return { splits, remainingPaise: 0, valid: true };
}

// Debt simplification — reduce a list of net balances to the minimum number of payments.
export interface SimplePayment {
  from: string;
  to: string;
  amount: number; // paise
}
export function simplifyDebts(balances: Record<string, number>): SimplePayment[] {
  const creditors: { u: string; a: number }[] = [];
  const debtors: { u: string; a: number }[] = [];
  for (const [u, b] of Object.entries(balances)) {
    if (b > 0) creditors.push({ u, a: b });
    else if (b < 0) debtors.push({ u, a: -b });
  }
  creditors.sort((x, y) => y.a - x.a);
  debtors.sort((x, y) => y.a - x.a);
  const out: SimplePayment[] = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amt = Math.min(debtors[i].a, creditors[j].a);
    out.push({ from: debtors[i].u, to: creditors[j].u, amount: amt });
    debtors[i].a -= amt;
    creditors[j].a -= amt;
    if (debtors[i].a === 0) i++;
    if (creditors[j].a === 0) j++;
  }
  return out;
}
