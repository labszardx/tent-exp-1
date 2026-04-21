import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SpendByCategory } from '../components/insights/SpendByCategory';
import { MonthTrend }      from '../components/insights/MonthTrend';
import { AmountText }      from '../components/ui/AmountText';
import { SkeletonCard }    from '../components/ui/SkeletonRow';
import { useGroup }        from '../hooks/useGroups';
import { useTransactions } from '../hooks/useTransactions';
import useAuthStore        from '../stores/authStore';
import { VOCAB }           from '../theme/vocabulary';
import { formatRupees }    from '../utils/currency';
import { MOCK_GROUPS, MOCK_TRANSACTIONS, MOCK_BALANCES } from '../utils/mockData';

export default function TrailMap() {
  const { id }   = useParams();
  const { user } = useAuthStore();
  const [selectedCat, setSelectedCat] = useState(null);

  const { data: groupData }  = useGroup(id);
  const group = groupData ?? MOCK_GROUPS.find(g => g.id === id) ?? MOCK_GROUPS[0];

  const { data: txnData, isPending } = useTransactions(id);
  const allTxns = (txnData && txnData.length > 0) ? txnData : MOCK_TRANSACTIONS.filter(t => t.groupId === id);
  const transactions = allTxns.filter(t => t.type === 'EXPENSE');

  const filtered = selectedCat
    ? transactions.filter(t => t.category === selectedCat)
    : transactions;

  const totalGroup  = transactions.reduce((s, t) => s + t.amount, 0);
  const myShare     = transactions.reduce((s, t) => {
    const sp = t.splits?.find(sp => sp.userId === user?.id);
    return s + (sp?.amount ?? 0);
  }, 0);
  const groupNet = Math.abs(MOCK_BALANCES[id]?.net ?? 0);
  const settled  = totalGroup > 0 ? Math.max(0, totalGroup - groupNet) : 0;

  const STATS = [
    { label: 'Total spent',   value: formatRupees(totalGroup),  icon: '💰' },
    { label: 'Your share',    value: formatRupees(myShare),     icon: '👤' },
    { label: 'Settled',       value: formatRupees(settled),        icon: '✅' },
    { label: 'Outstanding',   value: formatRupees(Math.abs(MOCK_BALANCES[id]?.net ?? 0)), icon: '⏳' },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 lg:px-6 pb-10">
      <div className="mb-5">
        <h1 className="font-heading text-xl font-bold text-foreground">{VOCAB.insights}</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{group?.name}</p>
      </div>

      {isPending ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <>
          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {STATS.map(({ label, value, icon }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card border border-border rounded-2xl p-4"
              >
                <div className="text-xl mb-2">{icon}</div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-lg font-heading font-bold text-foreground font-tabular">{value}</p>
              </motion.div>
            ))}
          </div>

          {/* Settled progress */}
          {totalGroup > 0 && (
            <div className="bg-card border border-border rounded-2xl p-4 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">Settled vs outstanding</span>
                <span className="text-xs font-tabular text-muted-foreground">
                  {Math.round((settled / totalGroup) * 100)}%
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(settled / totalGroup) * 100}%` }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="h-full rounded-full bg-positive"
                />
              </div>
            </div>
          )}

          {/* Spend by category */}
          <div className="bg-card border border-border rounded-2xl p-4 mb-6">
            <h2 className="font-heading text-base font-semibold text-foreground mb-4">
              Spend by category
              {selectedCat && (
                <button onClick={() => setSelectedCat(null)}
                  className="ml-2 text-xs text-primary font-normal">(clear)</button>
              )}
            </h2>
            <SpendByCategory
              transactions={transactions}
              onCategorySelect={setSelectedCat}
              selectedCategory={selectedCat}
            />
          </div>

          {/* Month trend */}
          <div className="bg-card border border-border rounded-2xl p-4">
            <h2 className="font-heading text-base font-semibold text-foreground mb-4">
              Monthly trend
            </h2>
            <MonthTrend transactions={allTxns} currentUserId={user?.id} />
            <div className="flex items-center gap-4 mt-3 justify-center">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-border" />
                <span className="text-xs text-muted-foreground">Group total</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-primary" />
                <span className="text-xs text-muted-foreground">My share</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
