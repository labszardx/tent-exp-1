// All arithmetic happens in integer paise to avoid float drift.
// UI displays rupees with 2 decimals.

export function toPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

export function toRupees(paise: number): number {
  return paise / 100;
}

export function formatAmount(amount: number, currency = '₹'): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const sign = amount < 0 ? '-' : '';
  return `${sign}${currency}${formatted}`;
}

export function formatAmountCompact(amount: number, currency = '₹'): string {
  const abs = Math.abs(amount);
  if (abs >= 100000) return `${currency}${(abs / 100000).toFixed(1)}L`;
  if (abs >= 1000) return `${currency}${(abs / 1000).toFixed(1)}k`;
  return formatAmount(amount, currency);
}

export function parseCurrency(input: string): number {
  const cleaned = input.replace(/[^0-9.]/g, '');
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

// Screen-reader-friendly spoken amount
export function amountA11y(amount: number, currency = 'rupees'): string {
  const abs = Math.abs(amount).toFixed(2);
  const prefix = amount < 0 ? 'minus ' : '';
  return `${prefix}${abs} ${currency}`;
}
