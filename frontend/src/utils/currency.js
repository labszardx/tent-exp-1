/** All monetary math in integer paise. Display helpers convert to rupees. */

/** Convert rupees (float) to paise (integer) */
export const toPaise = (rupees) => Math.round(Number(rupees) * 100);

/** Convert paise (integer) to rupees (float) */
export const toRupees = (paise) => paise / 100;

/** Format paise as display string: 125050 → '₹1,250.50' */
export const formatAmount = (paise, currency = '₹') => {
  const rupees = toRupees(Math.abs(paise));
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(rupees);
  return `${currency}${formatted}`;
};

/** Format rupees directly: 1250.5 → '₹1,250.50' */
export const formatRupees = (amount, currency = '₹') => {
  const abs = Math.abs(Number(amount));
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(abs);
  return `${currency}${formatted}`;
};

/** Aria label for screen readers: 1250 paise → 'twelve rupees and fifty paise' */
export const ariaAmount = (paise) => {
  const rupees = Math.floor(Math.abs(paise) / 100);
  const paiseRem = Math.abs(paise) % 100;
  if (paiseRem === 0) return `${rupees} rupees`;
  return `${rupees} rupees and ${paiseRem} paise`;
};

/** Parse a string input to paise safely */
export const parseAmount = (str) => {
  const cleaned = str.replace(/[^0-9.]/g, '');
  const num = parseFloat(cleaned);
  if (isNaN(num)) return 0;
  return Math.round(num * 100);
};

/** Add two paise values safely */
export const addPaise = (a, b) => Math.round(a) + Math.round(b);

/** Compact display for large amounts: ₹12.5K, ₹1.2L */
export const formatCompact = (amount, currency = '₹') => {
  const abs = Math.abs(Number(amount));
  if (abs >= 100000) return `${currency}${(abs / 100000).toFixed(1)}L`;
  if (abs >= 1000) return `${currency}${(abs / 1000).toFixed(1)}K`;
  return `${currency}${abs.toFixed(0)}`;
};
