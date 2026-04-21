import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { TentCard } from '../components/tent/TentCard';
import { SkeletonCard } from '../components/ui/SkeletonRow';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Button } from '../components/ui/button';
import { TentIcon } from '../components/ui/icons';
import { FAB } from '../components/ui/FAB';
import { AmountText } from '../components/ui/AmountText';
import { useGroups } from '../hooks/useGroups';
import useUiStore from '../stores/uiStore';
import { VOCAB, COPY } from '../theme/vocabulary';
import { MOCK_GROUPS, MOCK_BALANCES } from '../utils/mockData';

export default function Tents() {
  const navigate = useNavigate();
  const { openAddExpense } = useUiStore();
  const { data: groupsData, isPending, isError, error, refetch } = useGroups();
  const groups = (groupsData && groupsData.length > 0) ? groupsData : MOCK_GROUPS;

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 lg:px-6 lg:py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-heading text-xl font-bold text-foreground">{VOCAB.groups}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {groups.length} tent{groups.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button
          onClick={() => navigate('/tents/new')}
          size="sm" className="gap-1.5"
        >
          <Plus size={14} />
          {VOCAB.createGroup}
        </Button>
      </div>

      {/* List */}
      {isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : isError ? (
        <ErrorState message={error?.message} onRetry={refetch} />
      ) : groups.length === 0 ? (
        <EmptyState
          icon={TentIcon}
          title={COPY.emptyTents}
          ctaLabel={VOCAB.createGroup}
          onCta={() => navigate('/tents/new')}
        />
      ) : (
        <div className="space-y-3">
          {groups.map((group, i) => (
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

      <FAB onClick={() => navigate('/tents/new')} label={VOCAB.createGroup} />
    </div>
  );
}
