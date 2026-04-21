/** Pure split calculation functions — zero browser dependencies */

/**
 * Split amount equally among n participants.
 * Distributes rounding remainder to first participants.
 * @param {number} totalPaise - Total in integer paise
 * @param {string[]} userIds
 * @returns {Array<{userId: string, amount: number}>}
 */
export const splitEqual = (totalPaise, userIds) => {
  const n = userIds.length;
  if (n === 0) return [];
  const base = Math.floor(totalPaise / n);
  const remainder = totalPaise - base * n;
  return userIds.map((userId, i) => ({
    userId,
    amount: base + (i < remainder ? 1 : 0),
  }));
};

/**
 * Split by weighted shares.
 * @param {number} totalPaise
 * @param {Array<{userId: string, shares: number}>} participants
 */
export const splitByShares = (totalPaise, participants) => {
  const totalShares = participants.reduce((s, p) => s + p.shares, 0);
  if (totalShares === 0) return participants.map(p => ({ userId: p.userId, amount: 0 }));
  let allocated = 0;
  const splits = participants.map((p, i) => {
    if (i === participants.length - 1) {
      return { userId: p.userId, amount: totalPaise - allocated };
    }
    const amt = Math.round(totalPaise * (p.shares / totalShares));
    allocated += amt;
    return { userId: p.userId, amount: amt };
  });
  return splits;
};

/**
 * Split by percentages. Percentages must sum to 100.
 * @param {number} totalPaise
 * @param {Array<{userId: string, percent: number}>} participants
 */
export const splitByPercent = (totalPaise, participants) => {
  const totalPct = participants.reduce((s, p) => s + p.percent, 0);
  if (Math.abs(totalPct - 100) > 0.01) return null; // validation error
  let allocated = 0;
  return participants.map((p, i) => {
    if (i === participants.length - 1) {
      return { userId: p.userId, amount: totalPaise - allocated };
    }
    const amt = Math.round(totalPaise * (p.percent / 100));
    allocated += amt;
    return { userId: p.userId, amount: amt };
  });
};

/**
 * Exact amounts — each participant specifies their amount.
 * Must sum to total.
 */
export const splitExact = (totalPaise, participants) => {
  const sum = participants.reduce((s, p) => s + p.amount, 0);
  if (sum !== totalPaise) return null; // validation error
  return participants.map(p => ({ userId: p.userId, amount: p.amount }));
};

/** Simplify debts: greedy minimum transactions algorithm */
export const simplifyDebts = (balances) => {
  // balances: {[userId]: netPaise} (positive = owed TO user, negative = owes)
  const creditors = Object.entries(balances)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  const debtors = Object.entries(balances)
    .filter(([, v]) => v < 0)
    .sort((a, b) => a[1] - b[1]);

  const payments = [];
  let ci = 0, di = 0;
  const creds = creditors.map(([id, amt]) => ({ id, amt }));
  const debts = debtors.map(([id, amt]) => ({ id, amt: -amt }));

  while (ci < creds.length && di < debts.length) {
    const transfer = Math.min(creds[ci].amt, debts[di].amt);
    payments.push({ from: debts[di].id, to: creds[ci].id, amount: transfer });
    creds[ci].amt -= transfer;
    debts[di].amt -= transfer;
    if (creds[ci].amt === 0) ci++;
    if (debts[di].amt === 0) di++;
  }
  return payments;
};
