import type { CategoryKey } from './vocabulary';

// Keyword → category pure function used for smart-suggest in Add Expense
const KEYWORDS: Array<[RegExp, CategoryKey]> = [
  [/\b(dinner|lunch|breakfast|brunch|food|pizza|burger|cafe|coffee|tea|restaurant|snack|meal|grocery|groceries|bbq|biryani|chai|dosa)\b/i, 'FOOD'],
  [/\b(uber|ola|cab|taxi|flight|train|bus|metro|auto|rickshaw|ride|fare|toll|parking)\b/i, 'TRAVEL'],
  [/\b(hotel|airbnb|lodge|hostel|stay|room|accommodation|camp(site)?)\b/i, 'ACCOMMODATION'],
  [/\b(internet|wifi|electricity|water|bill|utility|gas|power|phone|recharge)\b/i, 'UTILITY'],
  [/\b(rent|cleaning|maintenance|laundry|housekeeping|repair|plumber|electrician)\b/i, 'HOUSEHOLD'],
  [/\b(petrol|diesel|fuel|gas\s?station|pump)\b/i, 'PETROL'],
];

export function matchCategory(description: string): CategoryKey | null {
  if (!description) return null;
  for (const [re, cat] of KEYWORDS) {
    if (re.test(description)) return cat;
  }
  return null;
}
