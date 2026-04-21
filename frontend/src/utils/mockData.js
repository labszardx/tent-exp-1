/** Demo mock data — used as UI fallback when API returns empty */

export const MOCK_USER = {
  id: 'demo-user-1',
  name: 'Alex Kumar',
  email: 'alex@example.com',
};

export const MOCK_MEMBERS = [
  { userId: 'demo-user-1', name: 'Alex Kumar',  email: 'alex@example.com',  isAdmin: true },
  { userId: 'demo-user-2', name: 'Priya Singh',  email: 'priya@example.com', isAdmin: false },
  { userId: 'demo-user-3', name: 'Sam Patel',    email: 'sam@example.com',   isAdmin: false },
  { userId: 'demo-user-4', name: 'Raj Mehta',    email: 'raj@example.com',   isAdmin: false },
  { userId: 'demo-user-5', name: 'Neha Sharma',  email: 'neha@example.com',  isAdmin: false },
];

export const MOCK_GROUPS = [
  {
    id: 'group-1',
    name: 'Manali Trip 2025',
    description: 'Annual mountain escape',
    members: MOCK_MEMBERS.slice(0, 4),
    createdAt: '2025-01-10T10:00:00Z',
    updatedAt: '2025-04-20T15:30:00Z',
  },
  {
    id: 'group-2',
    name: 'Koramangala Flat',
    description: 'Monthly shared expenses',
    members: MOCK_MEMBERS.slice(0, 3),
    createdAt: '2024-09-01T10:00:00Z',
    updatedAt: '2025-04-22T09:00:00Z',
  },
  {
    id: 'group-3',
    name: 'Office Lunch Club',
    description: 'Daily lunches at work',
    members: MOCK_MEMBERS,
    createdAt: '2025-02-15T10:00:00Z',
    updatedAt: '2025-04-21T12:30:00Z',
  },
];

export const MOCK_TRANSACTIONS = [
  {
    id: 'txn-1', groupId: 'group-1',
    description: 'Hotel Snowview Inn',
    amount: 12000, category: 'ACCOMMODATION',
    paidBy: 'demo-user-1', type: 'EXPENSE',
    splits: [
      { userId: 'demo-user-1', amount: 3000 },
      { userId: 'demo-user-2', amount: 3000 },
      { userId: 'demo-user-3', amount: 3000 },
      { userId: 'demo-user-4', amount: 3000 },
    ],
    createdAt: '2025-04-20T14:00:00Z',
  },
  {
    id: 'txn-2', groupId: 'group-1',
    description: 'Solang Valley adventure',
    amount: 4800, category: 'TRAVEL',
    paidBy: 'demo-user-2', type: 'EXPENSE',
    splits: [
      { userId: 'demo-user-1', amount: 1200 },
      { userId: 'demo-user-2', amount: 1200 },
      { userId: 'demo-user-3', amount: 1200 },
      { userId: 'demo-user-4', amount: 1200 },
    ],
    createdAt: '2025-04-20T18:00:00Z',
  },
  {
    id: 'txn-3', groupId: 'group-1',
    description: 'Dinner at Johnson\'s Café',
    amount: 2400, category: 'FOOD',
    paidBy: 'demo-user-3', type: 'EXPENSE',
    splits: [
      { userId: 'demo-user-1', amount: 600 },
      { userId: 'demo-user-2', amount: 600 },
      { userId: 'demo-user-3', amount: 600 },
      { userId: 'demo-user-4', amount: 600 },
    ],
    createdAt: '2025-04-21T20:00:00Z',
  },
  {
    id: 'txn-4', groupId: 'group-2',
    description: 'Electricity bill April',
    amount: 1800, category: 'UTILITY',
    paidBy: 'demo-user-1', type: 'EXPENSE',
    splits: [
      { userId: 'demo-user-1', amount: 600 },
      { userId: 'demo-user-2', amount: 600 },
      { userId: 'demo-user-3', amount: 600 },
    ],
    createdAt: '2025-04-22T09:00:00Z',
  },
  {
    id: 'txn-5', groupId: 'group-2',
    description: 'Groceries — BigBasket',
    amount: 2400, category: 'HOUSEHOLD',
    paidBy: 'demo-user-2', type: 'EXPENSE',
    splits: [
      { userId: 'demo-user-1', amount: 800 },
      { userId: 'demo-user-2', amount: 800 },
      { userId: 'demo-user-3', amount: 800 },
    ],
    createdAt: '2025-04-22T11:00:00Z',
  },
];

export const MOCK_ACTIVITIES = [
  {
    id: 'act-1', groupId: 'group-1', type: 'EXPENSE',
    message: 'Alex added "Hotel Snowview Inn" — ₹3,000 each',
    targetId: 'txn-1', createdAt: '2025-04-20T14:00:00Z',
  },
  {
    id: 'act-2', groupId: 'group-1', type: 'EXPENSE',
    message: 'Priya added "Solang Valley adventure" — ₹1,200 each',
    targetId: 'txn-2', createdAt: '2025-04-20T18:00:00Z',
  },
  {
    id: 'act-3', groupId: 'group-1', type: 'EXPENSE',
    message: 'Sam added "Dinner at Johnson\'s Café" — ₹600 each',
    targetId: 'txn-3', createdAt: '2025-04-21T20:00:00Z',
  },
  {
    id: 'act-4', groupId: 'group-2', type: 'EXPENSE',
    message: 'Alex added "Electricity bill April" — ₹600 each',
    targetId: 'txn-4', createdAt: '2025-04-22T09:00:00Z',
  },
  {
    id: 'act-5', groupId: 'group-2', type: 'EXPENSE',
    message: 'Priya added "Groceries — BigBasket" — ₹800 each',
    targetId: 'txn-5', createdAt: '2025-04-22T11:00:00Z',
  },
];

export const MOCK_BALANCES = {
  'group-1': { net: -1250, details: [{ name: 'Priya Singh', amount: -800 }, { name: 'Sam Patel', amount: -450 }] },
  'group-2': { net: 820, details: [{ name: 'Priya Singh', amount: 820 }] },
  'group-3': { net: 0, details: [] },
};
