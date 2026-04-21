import { useState, useEffect } from 'react';
import { formatRupees } from '../../utils/currency';
import { splitEqual, splitByShares, splitByPercent, splitExact } from '../../utils/splitCalculator';

const METHODS = [
  { id: 'equal',   label: 'Equal'  },
  { id: 'shares',  label: 'Shares' },
  { id: 'percent', label: 'Percent'},
  { id: 'exact',   label: 'Exact'  },
];

export const SplitSelector = ({
  totalPaise, members, selectedIds, onChange,
}) => {
  const [method, setMethod] = useState('equal');
  const [shares,  setShares]  = useState({});
  const [percents, setPercents] = useState({});
  const [exacts,  setExacts]   = useState({});

  // Initialize defaults when members/total change
  useEffect(() => {
    const n = selectedIds.length;
    if (n === 0) return;
    const baseShares  = Object.fromEntries(selectedIds.map(id => [id, 1]));
    const basePct     = Object.fromEntries(selectedIds.map(id => [id, Math.floor(100 / n)]));
    const baseExact   = Object.fromEntries(selectedIds.map(id => [id, Math.floor(totalPaise / n)]));
    setShares(prev  => ({ ...baseShares, ...Object.fromEntries(Object.entries(prev).filter(([k]) => selectedIds.includes(k))) }));
    setPercents(prev => ({ ...basePct,   ...Object.fromEntries(Object.entries(prev).filter(([k]) => selectedIds.includes(k))) }));
    setExacts(prev   => ({ ...baseExact, ...Object.fromEntries(Object.entries(prev).filter(([k]) => selectedIds.includes(k))) }));
  }, [selectedIds.join(','), totalPaise]);

  // Compute splits whenever inputs change
  useEffect(() => {
    if (selectedIds.length === 0) { onChange([]); return; }
    let splits = [];
    if (method === 'equal') {
      splits = splitEqual(totalPaise, selectedIds);
    } else if (method === 'shares') {
      splits = splitByShares(totalPaise, selectedIds.map(id => ({ userId: id, shares: shares[id] ?? 1 })));
    } else if (method === 'percent') {
      const result = splitByPercent(totalPaise, selectedIds.map(id => ({ userId: id, percent: percents[id] ?? 0 })));
      splits = result ?? [];
    } else if (method === 'exact') {
      const result = splitExact(totalPaise, selectedIds.map(id => ({ userId: id, amount: exacts[id] ?? 0 })));
      splits = result ?? [];
    }
    onChange(splits);
  }, [method, JSON.stringify(shares), JSON.stringify(percents), JSON.stringify(exacts), selectedIds.join(','), totalPaise]);

  const getMember = (id) => members.find(m => m.userId === id);
  const totalPercent = selectedIds.reduce((s, id) => s + (percents[id] ?? 0), 0);
  const totalExact   = selectedIds.reduce((s, id) => s + (exacts[id]   ?? 0), 0);
  const exactValid   = totalExact === totalPaise;
  const pctValid     = Math.abs(totalPercent - 100) < 0.1;

  return (
    <div className="space-y-3">
      {/* Method tabs */}
      <div className="flex bg-muted rounded-lg p-0.5">
        {METHODS.map(m => (
          <button key={m.id} type="button" onClick={() => setMethod(m.id)}
            className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-all duration-150
              ${method === m.id
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'}`}>
            {m.label}
          </button>
        ))}
      </div>

      {/* Per-person inputs */}
      <div className="space-y-2">
        {selectedIds.map((id) => {
          const m = getMember(id);
          if (!m) return null;
          const initials = m.name.split(' ').map(p => p[0]).join('').toUpperCase().slice(0,2);
          return (
            <div key={id} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center
                text-accent-foreground text-xs font-semibold flex-shrink-0">{initials}</div>
              <span className="flex-1 text-sm text-foreground truncate">{m.name.split(' ')[0]}</span>
              {method === 'equal' && (
                <span className="text-sm font-tabular text-muted-foreground">
                  {formatRupees(splitEqual(totalPaise, selectedIds).find(s => s.userId === id)?.amount ?? 0)}
                </span>
              )}
              {method === 'shares' && (
                <input type="number" min="0" value={shares[id] ?? 1}
                  onChange={e => setShares(p => ({ ...p, [id]: Math.max(0, parseInt(e.target.value) || 0) }))}
                  className="w-16 text-right text-sm bg-input border border-border rounded-md px-2 py-1
                    text-foreground font-tabular focus:outline-none focus:ring-1 focus:ring-ring" />
              )}
              {method === 'percent' && (
                <div className="flex items-center gap-1">
                  <input type="number" min="0" max="100" value={percents[id] ?? 0}
                    onChange={e => setPercents(p => ({ ...p, [id]: parseFloat(e.target.value) || 0 }))}
                    className="w-14 text-right text-sm bg-input border border-border rounded-md px-2 py-1
                      text-foreground font-tabular focus:outline-none focus:ring-1 focus:ring-ring" />
                  <span className="text-xs text-muted-foreground">%</span>
                </div>
              )}
              {method === 'exact' && (
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground">₹</span>
                  <input type="number" min="0" value={(exacts[id] ?? 0) / 100}
                    onChange={e => setExacts(p => ({ ...p, [id]: Math.round((parseFloat(e.target.value) || 0) * 100) }))}
                    className="w-20 text-right text-sm bg-input border border-border rounded-md px-2 py-1
                      text-foreground font-tabular focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Running total bar */}
      {(method === 'percent' || method === 'exact') && (
        <div className={`flex items-center justify-between text-xs px-3 py-2 rounded-lg
          ${(method === 'percent' ? pctValid : exactValid)
            ? 'bg-positive/10 text-positive'
            : 'bg-warning/10 text-warning'}`}>
          <span>Running total</span>
          <span className="font-tabular font-medium">
            {method === 'percent'
              ? `${totalPercent.toFixed(0)}% of 100%`
              : `${formatRupees(totalExact / 100)} of ${formatRupees(totalPaise / 100)}`}
          </span>
          {(method === 'percent' ? pctValid : exactValid) && <span>✓</span>}
        </div>
      )}
    </div>
  );
};
