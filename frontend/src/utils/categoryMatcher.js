/** Auto-detect category from expense description */

const KEYWORDS = {
  FOOD: [
    'food', 'lunch', 'dinner', 'breakfast', 'café', 'cafe', 'restaurant',
    'pizza', 'burger', 'biryani', 'snack', 'coffee', 'tea', 'meal', 'eat',
    'dine', 'dining', 'buffet', 'dhaba', 'swiggy', 'zomato', 'dominos',
    'mcdonalds', 'kfc', 'subway', 'ice cream', 'dessert', 'bakery',
  ],
  TRAVEL: [
    'travel', 'flight', 'train', 'bus', 'taxi', 'uber', 'ola', 'auto',
    'trip', 'cab', 'metro', 'ticket', 'rapido', 'rapido', 'toll', 'highway',
    'airport', 'station', 'ferry', 'boat', 'rickshaw',
  ],
  ACCOMMODATION: [
    'hotel', 'hostel', 'airbnb', 'rent', 'accommodation', 'stay', 'room',
    'lodge', 'resort', 'motel', 'inn', 'pg', 'guesthouse', 'villa',
  ],
  UTILITY: [
    'electricity', 'water', 'internet', 'wifi', 'gas', 'maintenance',
    'bill', 'utility', 'mobile', 'phone', 'broadband', 'cable', 'dth',
  ],
  HOUSEHOLD: [
    'grocery', 'supermarket', 'household', 'cleaning', 'supplies', 'home',
    'kitchen', 'vegetables', 'fruits', 'milk', 'bread', 'eggs', 'bigbasket',
    'blinkit', 'zepto', 'amazon',
  ],
  PETROL: [
    'petrol', 'fuel', 'diesel', 'gas station', 'filling', 'cng', 'bpcl',
    'hp', 'ioc', 'indian oil', 'bharat petroleum',
  ],
  SETTLEMENT: [
    'settle', 'settled', 'payment', 'paid back', 'return', 'upi', 'gpay',
    'phonepe', 'paytm', 'neft', 'transfer',
  ],
};

export const matchCategory = (description) => {
  if (!description) return 'OTHER';
  const lower = description.toLowerCase();
  for (const [cat, keywords] of Object.entries(KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) return cat;
  }
  return 'OTHER';
};

export const getCategoryIcon = (category) => {
  const MAP = {
    FOOD: '🍽',
    TRAVEL: '🚗',
    ACCOMMODATION: '🏕',
    UTILITY: '💡',
    HOUSEHOLD: '🏠',
    PETROL: '⛽',
    SETTLEMENT: '🤝',
    OTHER: '📌',
  };
  return MAP[category] ?? '📌';
};
