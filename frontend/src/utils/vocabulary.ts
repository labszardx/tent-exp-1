export const VOCAB = {
  group: 'Tent',
  groups: 'Tents',
  createGroup: 'Pitch a tent',
  archiveGroup: 'Pack up',
  leaveGroup: 'Head home',
  addExpense: 'Tent it',
  settleUp: 'Clear the campsite',
  settleSuccess: 'All squared away',
  members: 'Tentmates',
  addMember: 'Invite to the tent',
  removeMember: 'Send home',
  balancePositive: 'Camp credit',
  balanceNegative: 'Camp debt',
  balanced: 'Even ground',
  activityFeed: 'Camp log',
  insights: 'Trail map',
  categories: {
    FOOD: 'Mess tent',
    TRAVEL: 'Trail',
    ACCOMMODATION: 'Base camp',
    UTILITY: 'Camp supply',
    HOUSEHOLD: 'Home tent',
    PETROL: 'Fuel stop',
    SETTLEMENT: 'Settled',
    OTHER: 'Misc',
  },
  exportData: 'Pack your bags',
  deleteAccount: 'Strike camp',
} as const;

export type CategoryKey = keyof typeof VOCAB.categories;

export const CATEGORY_ORDER: CategoryKey[] = [
  'FOOD', 'TRAVEL', 'ACCOMMODATION', 'UTILITY', 'HOUSEHOLD', 'PETROL', 'OTHER',
];

// Tiny i18n shim — single source of truth for user-facing strings
export function t(key: keyof typeof VOCAB | string): string {
  // @ts-expect-error runtime lookup
  return VOCAB[key] ?? key;
}
