import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Switch } from '../components/ui/switch';
import { AmountText } from '../components/ui/AmountText';
import { Button } from '../components/ui/button';
import { TentCard } from '../components/tent/TentCard';
import { SkeletonCard } from '../components/ui/SkeletonRow';
import { EmptyState } from '../components/ui/EmptyState';
import { CompassIcon } from '../components/ui/icons';
import { useGroups } from '../hooks/useGroups';
import useAuthStore from '../stores/authStore';
import { VOCAB, COPY } from '../theme/vocabulary';
import { simplifyDebts } from '../utils/splitCalculator';
import { formatRupees } from '../utils/currency';
import { MOCK_GROUPS, MOCK_BALANCES } from '../utils/mockData';

export default function Balances() {
  const navigate  = useNavigate();
  const { user }  = useAuthStore();
  const [simplify, setSimplify] = useState(false);

  const { data: groupsData, isPending } = useGroups();
  const groups = (groupsData && groupsData.length > 0) ? groupsData : MOCK_GROUPS;

  // Compute net across all groups
  const netBalance = groups.reduce((sum, g) => sum + (MOCK_BALANCES[g.id]?.net ?? 0), 0);

  // All breakdown items
  const allBalances = groups.flatMap(g =>
    (MOCK_BALANCES[g.id]?.details ?? []).map(d => ({ ...d, groupName: g.name, groupId: g.id }))
  );

  // Non-zero groups
  const activeGroups = groups.filter(g => (MOCK_BALANCES[g.id]?.net ?? 0) !== 0);

  // Simplified debts
  const rawBalanceMap = groups.reduce((acc, g) => {
    const details = MOCK_BALANCES[g.id]?.details ?? [];
    details.forEach(d => {
      acc[d.name] = (acc[d.name] ?? 0) + d.amount;
    });
    return acc;
  }, {});
  const simplified = simplifyDebts(rawBalanceMap);

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 lg:px-6 pb-10">
      {/* Global net */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl p-5 mb-5 ${
          netBalance > 0 ? 'bg-positive/5 border border-positive/20'
        : netBalance < 0 ? 'bg-negative/5 border border-negative/20'
        : 'bg-muted/30 border border-border'}`}
      >
        <p className="text-sm text-muted-foreground mb-1">
          {netBalance > 0 ? 'Overall camp credit' :
           netBalance < 0 ? 'Overall camp debt' : VOCAB.balanced}
        </p>
        <AmountText amount={netBalance} size="3xl" showSign />
        {netBalance === 0 && (
          <p className="text-xs text-muted-foreground mt-1">{COPY.balanceZero}</p>
        )}
      </motion.div>

      {/* Simplify toggle */}
      {allBalances.length > 0 && (
        <div className="flex items-center justify-between mb-5 px-1">
          <div>
            <p className="text-sm font-medium text-foreground">Simplify debts</p>
            <p className="text-xs text-muted-foreground">Minimum payments across all tents</p>
          </div>
          <Switch checked={simplify} onCheckedChange={setSimplify} aria-label="Simplify debts" />
        </div>
      )}

      {/* Content */}
      {isPending ? (
        <div className="space-y-3">
          {[1,2].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : activeGroups.length === 0 ? (
        <EmptyState
          icon={CompassIcon}
          title="Even ground"
          subtitle="All your tents are settled. Go treat yourself."
        />
      ) : simplify ? (
        /* Simplified view */
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Minimum payments ({simplified.length})
            </h2>
          </div>
          {simplified.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">All settled!</div>
          ) : (
            <div className="divide-y divide-border">
              {simplified.map((pay, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3.5">
                  <span className="text-sm text-muted-foreground flex-shrink-0">{pay.from}</span>
                  <span className="text-xs text-muted-foreground">→</span>
                  <span className="text-sm font-medium text-foreground flex-1">{pay.to}</span>
                  <span className="text-sm font-tabular font-semibold text-negative">
                    {formatRupees(pay.amount / 100)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Per-tent view */
        <div className="space-y-3">
          {activeGroups.map((group, i) => (
            <TentCard
              key={group.id}
              group={group}
              balance={MOCK_BALANCES[group.id]?.net ?? 0}
              lastActivity={group.updatedAt}
              index={i}
            />
          ))}
        </div>
      )}

      {/* Settle all CTA */}
      {netBalance < 0 && (
        <div className="mt-6">
          <Button
            className="w-full h-12 font-semibold"
            onClick={() => navigate('/tents')}
          >
            {VOCAB.settleUp}
          </Button>
        </div>
      )}
    </div>
  );
}
