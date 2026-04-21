export const VOCAB = {
  group:         'Tent',
  groups:        'Tents',
  createGroup:   'Pitch a tent',
  archiveGroup:  'Pack up',
  leaveGroup:    'Head home',
  addExpense:    'Tent it',
  settleUp:      'Clear the campsite',
  settleSuccess: 'All squared away 🏕️',
  members:       'Tentmates',
  addMember:     'Invite to the tent',
  removeMember:  'Send home',
  balancePositive: 'Camp credit',
  balanceNegative: 'Camp debt',
  balanced:      'Even ground',
  activityFeed:  'Camp log',
  insights:      'Trail map',
  categories: {
    FOOD:          'Mess tent',
    TRAVEL:        'Trail',
    ACCOMMODATION: 'Base camp',
    UTILITY:       'Camp supply',
    HOUSEHOLD:     'Home tent',
    PETROL:        'Fuel stop',
    SETTLEMENT:    'Settled',
    OTHER:         'Misc',
  },
  exportData:    'Pack your bags',
  deleteAccount: 'Strike camp',
};

export const COPY = {
  appLoading:     'Setting up camp…',
  loginCta:       'Enter the tent',
  registerCta:    'Pitch your first tent',
  emptyTents:     'No tents yet. Gather your people.',
  emptyCampLog:   'The camp log is quiet.',
  emptyCampLogSub:'Tent something with friends.',
  emptyExpenses:  'Nothing spent yet. First round\'s on who?',
  balanceZero:    'Even ground. You\'re all square 🏕️',
  expenseAdded:   (amount, n) => `Tented! ₹${amount} split across ${n} tentmates.`,
  settleDone:     'All squared away ✓',
  offline:        'Off the grid. Changes will sync when you\'re back.',
  deleteConfirm:  'Burn this from the log? This can\'t be undone.',
  archiveConfirm: 'Pack up this tent? History stays safe.',
  csvDone:        (n) => `Camp moved! ${n} expenses imported.`,
  greeting: (name) => {
    const h = new Date().getHours();
    const time = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
    return `Good ${time}, ${name}`;
  },
};

export const CATEGORY_LIST = [
  'FOOD', 'TRAVEL', 'ACCOMMODATION', 'UTILITY', 'HOUSEHOLD', 'PETROL', 'OTHER',
];
