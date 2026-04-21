import { useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { format, isToday, isYesterday } from 'date-fns';
import { ActivityItem } from '../components/activity/ActivityItem';
import { BalanceSummary } from '../components/tent/BalanceSummary';
import { SkeletonList } from '../components/ui/SkeletonRow';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { FAB } from '../components/ui/FAB';
import { AmountText } from '../components/ui/AmountText';
import { LeafIcon, TentIcon } from '../components/ui/icons';
import { Button } from '../components/ui/button';
import { useGroups } from '../hooks/useGroups';
import { useActivities } from '../hooks/useActivities';
import useAuthStore from '../stores/authStore';
import useUiStore from '../stores/uiStore';
import { COPY, VOCAB } from '../theme/vocabulary';
import { MOCK_ACTIVITIES, MOCK_GROUPS, MOCK_BALANCES } from '../utils/mockData';

const getDateLabel = (dateStr) => {
  const d = new Date(dateStr);
  if (isToday(d))     return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMMM d');
};

export default function Home() {
  const navigate  = useNavigate();
  const { user }  = useAuthStore();
  const { openAddExpense } = useUiStore();

  const { data: groupsData, isPending: groupsLoading } = useGroups();
  // Use mock when API returns empty or is loading
  const groups   = (groupsData && groupsData.length > 0) ? groupsData : MOCK_GROUPS;
  const isDemo   = !groupsData || groupsData.length === 0;
  const groupIds = isDemo ? [] : groups.map(g => g.id); // skip API if using mock

  const { data, isPending, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage, refetch }
    = useActivities(groupIds);

  const rawActivities = data?.pages.flatMap(p => p?.content ?? (Array.isArray(p) ? p : [])) ?? [];
  // Always show mock activities for demo; use real when available
  const activities = rawActivities.length > 0 ? rawActivities : MOCK_ACTIVITIES;

  // Infinite scroll sentinel
  const { ref: sentinelRef } = useInView({
    threshold: 0.1,
    onChange: (inView) => { if (inView && hasNextPage && !isFetchingNextPage) fetchNextPage(); },
  });

  // Compute net balance from groups (mock fallback)
  const netBalance = groups.reduce((sum, g) => {
    const b = MOCK_BALANCES[g.id];
    return sum + (b?.net ?? 0);
  }, 0);

  // Group activities by date
  const grouped = activities.reduce((acc, act) => {
    const label = getDateLabel(act.createdAt);
    if (!acc[label]) acc[label] = [];
    acc[label].push(act);
    return acc;
  }, {});

  const groupNameMap = Object.fromEntries(groups.map(g => [g.id, g.name]));

  return (
    <div className="max-w-2xl mx-auto lg:max-w-none">
      <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-6 lg:px-6 lg:py-6">

        {/* Activity feed */}
        <div>
          {/* Mobile greeting */}
          <div className="px-4 pt-4 pb-3 lg:pt-0">
            <h2 className="font-heading text-xl font-bold text-foreground">
              {COPY.greeting(user?.name?.split(' ')[0] ?? 'there')}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">{VOCAB.activityFeed}</p>
          </div>

          {/* Mobile balance card */}
          <div className="px-4 mb-4 lg:hidden">
            <BalanceSummary
              netBalance={netBalance}
              breakdown={groups.flatMap(g => MOCK_BALANCES[g.id]?.details ?? [])}
            />
          </div>

          {/* Activity list */}
          <div className="bg-card border border-border rounded-2xl mx-4 overflow-hidden lg:mx-0">
            {isPending && !isDemo ? (
              <SkeletonList count={6} />
            ) : isError && !isDemo ? (
              <ErrorState message={error?.message} onRetry={refetch} />
            ) : activities.length === 0 ? (
              <EmptyState
                icon={LeafIcon}
                title={COPY.emptyCampLog}
                subtitle={COPY.emptyCampLogSub}
                ctaLabel={VOCAB.createGroup}
                onCta={() => navigate('/tents/new')}
              />
            ) : (
              <div>
                {Object.entries(grouped).map(([label, items], gi) => (
                  <div key={label}>
                    <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm
                      px-4 py-2 border-b border-border">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {label}
                      </span>
                    </div>
                    <div className="divide-y divide-border">
                      {items.map((act, ai) => (
                        <motion.div
                          key={act.id}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: (gi * 5 + ai) * 0.025 }}
                        >
                          <ActivityItem
                            activity={act}
                            groupName={groupNameMap[act.groupId]}
                          />
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Infinite scroll sentinel */}
                <div ref={sentinelRef} className="py-2">
                  {isFetchingNextPage && (
                    <div className="flex justify-center py-3">
                      <span className="w-5 h-5 border-2 border-border border-t-primary
                        rounded-full animate-spin" />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Desktop right column: balance summary */}
        <div className="hidden lg:block">
          <div className="sticky top-6 space-y-4">
            <BalanceSummary
              netBalance={netBalance}
              breakdown={groups.flatMap(g => MOCK_BALANCES[g.id]?.details ?? [])}
            />
            {netBalance < 0 && (
              <Button className="w-full" onClick={() => navigate('/balances')}>
                {VOCAB.settleUp}
              </Button>
            )}
            {netBalance > 0 && (
              <Button variant="outline" className="w-full" onClick={() => navigate('/balances')}>
                View breakdown
              </Button>
            )}
          </div>
        </div>
      </div>

      <FAB onClick={() => openAddExpense()} />
    </div>
  );
}
