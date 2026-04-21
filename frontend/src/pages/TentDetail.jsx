import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { ChevronRight } from 'lucide-react';
import { AvatarRow } from '../components/ui/TentAvatar';
import { AmountText } from '../components/ui/AmountText';
import { ExpenseCard } from '../components/expense/ExpenseCard';
import { SkeletonList } from '../components/ui/SkeletonRow';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Button } from '../components/ui/button';
import { TentIcon, HandshakeIcon, MembersIcon, TrailIcon } from '../components/ui/icons';
import { useGroup } from '../hooks/useGroups';
import { useTransactions } from '../hooks/useTransactions';
import useAuthStore from '../stores/authStore';
import useUiStore from '../stores/uiStore';
import { VOCAB, COPY } from '../theme/vocabulary';
import { formatRupees } from '../utils/currency';
import { MOCK_GROUPS, MOCK_TRANSACTIONS, MOCK_BALANCES } from '../utils/mockData';

export default function TentDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { openAddExpense } = useUiStore();

  const { data: groupData, isPending: groupLoading, isError: groupError } = useGroup(id);
  // Use mock if API returns nothing (demo mode)
  const group = (groupData && groupData.id) ? groupData
    : MOCK_GROUPS.find(g => g.id === id) ?? MOCK_GROUPS[0];

  const { data: txnData, isPending: txnLoading, isError: txnError, refetch } = useTransactions(id);
  const transactions = (txnData && txnData.length > 0) ? txnData : MOCK_TRANSACTIONS.filter(t => t.groupId === id);

  const balance = MOCK_BALANCES[id]?.net ?? 0;
  const members = group?.members ?? [];

  // Group transactions by month
  const grouped = transactions.reduce((acc, txn) => {
    const key = format(new Date(txn.createdAt), 'MMMM yyyy');
    if (!acc[key]) acc[key] = [];
    acc[key].push(txn);
    return acc;
  }, {});

  const ACTIONS = [
    { label: VOCAB.addExpense,  icon: TentIcon,      onClick: () => openAddExpense(id), primary: true },
    { label: VOCAB.settleUp,    icon: HandshakeIcon, onClick: () => navigate(`/tents/${id}/settle`) },
    { label: VOCAB.members,     icon: MembersIcon,   onClick: () => {} },
    { label: VOCAB.insights,    icon: TrailIcon,     onClick: () => navigate(`/tents/${id}/trail-map`) },
  ];

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="px-4 pt-4 pb-5 lg:px-6 lg:pt-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="font-heading text-xl font-bold text-foreground leading-tight">
              {group?.name}
            </h1>
            {group?.description && (
              <p className="text-xs text-muted-foreground mt-0.5">{group.description}</p>
            )}
          </div>
          <div className="text-right flex-shrink-0">
            <AmountText amount={balance} size="xl" showSign />
            <p className={`text-xs mt-0.5 ${balance > 0 ? 'text-positive' : balance < 0 ? 'text-negative' : 'text-muted-foreground'}`}>
              {balance > 0 ? 'camp credit' : balance < 0 ? 'camp debt' : 'even'}
            </p>
          </div>
        </div>

        {/* Members row */}
        <div className="flex items-center gap-3 mt-3">
          <AvatarRow members={members} max={5} size="sm" />
          <span className="text-xs text-muted-foreground">
            {members.length} {VOCAB.members.toLowerCase()}
          </span>
        </div>

        {/* Action chips */}
        <div className="flex gap-2 mt-4 overflow-x-auto pb-1">
          {ACTIONS.map(({ label, icon: Icon, onClick, primary }) => (
            <motion.button
              key={label}
              whileTap={{ scale: 0.96 }}
              onClick={onClick}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium
                flex-shrink-0 transition-all duration-150 no-select
                ${primary
                  ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                  : 'bg-muted text-foreground hover:bg-surface-elevated border border-border'}`}
            >
              <Icon size={15} />
              {label}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Expense list */}
      <div className="px-4 pb-24 lg:px-6">
        {txnLoading ? (
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <SkeletonList count={4} />
          </div>
        ) : txnError ? (
          <ErrorState onRetry={refetch} />
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={TentIcon}
            title={COPY.emptyExpenses}
            ctaLabel={VOCAB.addExpense}
            onCta={() => openAddExpense(id)}
          />
        ) : (
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            {Object.entries(grouped).map(([month, txns]) => (
              <div key={month}>
                <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm
                  px-4 py-2 border-b border-border">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {month}
                  </span>
                </div>
                <div className="divide-y divide-border">
                  {txns.map(txn => (
                    <motion.div
                      key={txn.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <ExpenseCard
                        transaction={txn}
                        members={members}
                        currentUserId={user?.id}
                      />
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sticky settle bar */}
      {balance !== 0 && (
        <motion.div
          initial={{ y: 80 }}
          animate={{ y: 0 }}
          className="fixed bottom-16 left-0 right-0 lg:left-60 px-4 pb-2"
        >
          <button
            onClick={() => navigate(`/tents/${id}/settle`)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl
              bg-card border border-border shadow-elevated
              hover:border-primary/30 transition-all duration-150"
          >
            <div className="text-left">
              <p className="text-sm font-medium text-foreground">
                {balance < 0
                  ? `You owe ${formatRupees(Math.abs(balance))}`
                  : `You're owed ${formatRupees(balance)}`}
              </p>
              <p className="text-xs text-muted-foreground">{VOCAB.settleUp}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-semibold font-tabular
                ${balance < 0 ? 'text-negative' : 'text-positive'}`}>
                {balance < 0 ? '-' : '+'}{formatRupees(Math.abs(balance))}
              </span>
              <ChevronRight size={16} className="text-muted-foreground" />
            </div>
          </button>
        </motion.div>
      )}
    </div>
  );
}
