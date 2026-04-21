import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { formatRupees } from '../../utils/currency';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-border rounded-xl px-3 py-2 shadow-elevated text-xs">
      <p className="font-medium text-foreground mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} className="font-tabular" style={{ color: p.fill }}>
          {p.name}: {formatRupees(p.value)}
        </p>
      ))}
    </div>
  );
};

export const MonthTrend = ({ transactions = [], currentUserId }) => {
  // Build last 6 months
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = subMonths(new Date(), 5 - i);
    return {
      key:   format(d, 'yyyy-MM'),
      label: format(d, 'MMM'),
      start: startOfMonth(d),
      end:   endOfMonth(d),
    };
  });

  const data = months.map(({ key, label, start, end }) => {
    const monthTxns = transactions.filter(t => {
      const d = new Date(t.createdAt);
      return d >= start && d <= end && t.type === 'EXPENSE';
    });
    const total   = monthTxns.reduce((s, t) => s + t.amount, 0);
    const myShare = monthTxns.reduce((s, t) => {
      const split = t.splits?.find(sp => sp.userId === currentUserId);
      return s + (split?.amount ?? 0);
    }, 0);
    return { label, total, myShare };
  });

  const hasData = data.some(d => d.total > 0);

  if (!hasData) return (
    <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
      No spend history yet
    </div>
  );

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} barGap={2} barSize={16}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="hsl(var(--border))"
          vertical={false}
        />
        <XAxis
          dataKey="label"
          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
          axisLine={false} tickLine={false}
        />
        <YAxis hide />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted) / 0.3)' }} />
        <Bar dataKey="total"   name="Group" fill="hsl(var(--border))" radius={[4,4,0,0]} />
        <Bar dataKey="myShare" name="My share" fill="hsl(var(--primary))" radius={[4,4,0,0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};
