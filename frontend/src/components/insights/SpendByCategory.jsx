import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { VOCAB } from '../../theme/vocabulary';
import { formatRupees } from '../../utils/currency';

const CAT_COLORS = [
  'hsl(32 95% 55%)',  // amber - FOOD
  'hsl(200 80% 55%)', // sky - TRAVEL
  'hsl(160 75% 42%)', // emerald - ACCOMMODATION
  'hsl(280 65% 60%)', // violet - UTILITY
  'hsl(120 55% 42%)', // green - HOUSEHOLD
  'hsl(340 70% 58%)', // rose - PETROL
  'hsl(239 84% 67%)', // indigo - SETTLEMENT
  'hsl(30 10% 55%)',  // stone - OTHER
];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="bg-popover border border-border rounded-xl px-3 py-2 shadow-elevated">
      <p className="text-xs font-medium text-foreground">{name}</p>
      <p className="text-sm font-tabular font-semibold text-foreground">{formatRupees(value)}</p>
    </div>
  );
};

export const SpendByCategory = ({ transactions = [], onCategorySelect, selectedCategory }) => {
  // Aggregate by category
  const data = Object.entries(
    transactions.reduce((acc, txn) => {
      if (txn.type === 'SETTLEMENT') return acc;
      const cat = txn.category ?? 'OTHER';
      acc[cat] = (acc[cat] ?? 0) + txn.amount;
      return acc;
    }, {})
  )
  .filter(([, v]) => v > 0)
  .map(([name, value]) => ({ name: VOCAB.categories[name] ?? name, key: name, value }))
  .sort((a, b) => b.value - a.value);

  if (data.length === 0) return (
    <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
      No spend data yet
    </div>
  );

  return (
    <div className="space-y-4">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%" cy="50%"
            innerRadius={60} outerRadius={90}
            paddingAngle={2}
            onClick={(d) => onCategorySelect?.(d.key === selectedCategory ? null : d.key)}
            style={{ cursor: 'pointer' }}
          >
            {data.map((entry, i) => (
              <Cell
                key={entry.key}
                fill={CAT_COLORS[i % CAT_COLORS.length]}
                opacity={selectedCategory && selectedCategory !== entry.key ? 0.4 : 1}
                stroke="none"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="space-y-2">
        {data.map((entry, i) => (
          <button key={entry.key}
            onClick={() => onCategorySelect?.(entry.key === selectedCategory ? null : entry.key)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl
              transition-all duration-150
              ${selectedCategory === entry.key ? 'bg-muted' : 'hover:bg-muted/50'}`}>
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ background: CAT_COLORS[i % CAT_COLORS.length] }} />
            <span className="flex-1 text-sm text-foreground text-left">{entry.name}</span>
            <span className="text-sm font-tabular text-muted-foreground">
              {formatRupees(entry.value)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
