import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { formatDistanceToNow, format, isToday, isYesterday } from 'date-fns';
import { SafeContainer } from '../../src/components/layout/SafeContainer';
import { useAuthStore } from '../../src/stores/authStore';
import { groupsApi } from '../../src/api/groups';
import { activitiesApi } from '../../src/api/activities';
import { theme, colors, radii, spacing } from '../../src/theme/tokens';
import { Avatar } from '../../src/components/shared/Avatar';
import { AmountText } from '../../src/components/shared/AmountText';
import { SkeletonCard } from '../../src/components/shared/SkeletonRow';
import { EmptyState } from '../../src/components/shared/EmptyState';
import { ErrorState } from '../../src/components/shared/ErrorState';
import { FAB } from '../../src/components/shared/FAB';
import { CATEGORY_ICON, SunriseIcon, CampfireIcon, MembersIcon, HandshakeIcon, TentIcon } from '../../src/components/shared/icons';
import type { Activity, Group } from '../../src/api/types';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function activityIcon(a: Activity) {
  switch (a.activityType) {
    case 'TRANSACTION_CREATED':
    case 'TRANSACTION_UPDATED':
      return <CATEGORY_ICON.OTHER size={18} color={colors.gray100} />;
    case 'SETTLEMENT_COMPLETED':
      return <HandshakeIcon size={18} color={colors.positive} />;
    case 'MEMBER_ADDED':
    case 'MEMBER_REMOVED':
      return <MembersIcon size={18} color={colors.primary400} />;
    case 'GROUP_CREATED':
    case 'GROUP_UPDATED':
      return <TentIcon size={18} color={colors.primary400} />;
    default:
      return <CampfireIcon size={18} color={colors.gray300} />;
  }
}

function activityLabel(a: Activity) {
  switch (a.activityType) {
    case 'TRANSACTION_CREATED': return `${a.actorName} tented an expense`;
    case 'TRANSACTION_UPDATED': return `${a.actorName} edited an expense`;
    case 'SETTLEMENT_COMPLETED': return `${a.actorName} cleared a balance`;
    case 'MEMBER_ADDED': return `${a.actorName} invited a tentmate`;
    case 'MEMBER_REMOVED': return `${a.actorName} sent someone home`;
    case 'GROUP_CREATED': return `${a.actorName} pitched a new tent`;
    case 'GROUP_UPDATED': return `${a.actorName} updated the tent`;
    default: return a.message ?? 'Activity';
  }
}

function dateHeader(d: Date) {
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'EEE, MMM d');
}

export default function Home() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const groupsQuery = useQuery({
    queryKey: ['groups', user?.id],
    queryFn: () => groupsApi.listByUser(user!.id),
    enabled: !!user,
  });

  const groupIds = useMemo(() => (groupsQuery.data ?? []).map((g) => g.id), [groupsQuery.data]);

  const actQuery = useQuery({
    queryKey: ['activities', groupIds],
    queryFn: () => activitiesApi.fetchMultiGroup(groupIds, 0, 30),
    enabled: groupIds.length > 0,
    refetchInterval: 30000,
  });

  // Net balance across all groups
  const netBalance = useMemo(() => {
    if (!groupsQuery.data || !user) return 0;
    return groupsQuery.data.reduce((sum: number, g: Group) => sum + (g.userStats?.[user.id]?.balance ?? 0), 0);
  }, [groupsQuery.data, user]);

  const sections = useMemo(() => {
    const rows = actQuery.data?.content ?? [];
    const bucket: Record<string, Activity[]> = {};
    const order: string[] = [];
    for (const a of rows) {
      const key = dateHeader(new Date(a.createdAt));
      if (!bucket[key]) { bucket[key] = []; order.push(key); }
      bucket[key].push(a);
    }
    // Flatten to FlatList items with headers
    const flat: Array<{ type: 'header' | 'item'; key: string; data?: Activity; title?: string }> = [];
    order.forEach((k) => {
      flat.push({ type: 'header', key: `h-${k}`, title: k });
      bucket[k].forEach((a) => flat.push({ type: 'item', key: a.id, data: a }));
    });
    return flat;
  }, [actQuery.data]);

  const loading = groupsQuery.isLoading || (groupIds.length > 0 && actQuery.isLoading);
  const error = groupsQuery.error || actQuery.error;
  const empty = !loading && !error && (groupIds.length === 0 || sections.length === 0);

  return (
    <SafeContainer>
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar name={user?.name} size={42} />
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <SunriseIcon size={14} color={theme.textMuted} />
              <Text style={styles.greeting}>{greeting()},</Text>
            </View>
            <Text style={styles.name}>{user?.name ?? 'friend'}</Text>
          </View>
        </View>
      </View>

      <Pressable
        testID="net-balance-pill"
        onPress={() => router.push('/(tabs)/balances')}
        style={[
          styles.netPill,
          { backgroundColor: Math.abs(netBalance) < 0.01 ? colors.surfaceDark2 : (netBalance > 0 ? 'rgba(16,185,129,0.12)' : 'rgba(244,63,94,0.12)') },
          { borderColor: Math.abs(netBalance) < 0.01 ? colors.gray800 : (netBalance > 0 ? colors.positive : colors.negative) },
        ]}
      >
        <Text style={styles.netLabel}>
          {Math.abs(netBalance) < 0.01 ? 'Even ground' : netBalance > 0 ? 'Camp credit' : 'Camp debt'}
        </Text>
        <AmountText amount={Math.abs(netBalance)} size="2xl" bold semantic={false} style={{ color: netBalance > 0 ? colors.positive : netBalance < 0 ? colors.negative : theme.text }} />
        <Text style={styles.netHint}>Tap for details →</Text>
      </Pressable>

      <Text style={styles.sectionTitle}>Camp log</Text>

      {loading ? (
        <View style={{ paddingHorizontal: 16 }}>
          <SkeletonCard lines={3} />
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
        </View>
      ) : error ? (
        <ErrorState message={(error as any)?.userMessage ?? 'Try again in a moment.'} onRetry={() => { groupsQuery.refetch(); actQuery.refetch(); }} testID="activity-error" />
      ) : empty ? (
        <EmptyState
          icon={<CampfireIcon size={48} color={colors.gray500} />}
          title="The camp log is quiet"
          subtitle="Pitch a tent and tent your first expense."
          ctaLabel="Pitch a tent"
          onCta={() => router.push('/(tabs)/tents')}
          testID="home-empty"
        />
      ) : (
        <FlatList
          testID="activity-list"
          data={sections}
          keyExtractor={(it) => it.key}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
          refreshControl={<RefreshControl refreshing={actQuery.isFetching && !actQuery.isLoading} onRefresh={() => actQuery.refetch()} tintColor={theme.primary} />}
          renderItem={({ item }) => {
            if (item.type === 'header') {
              return <Text style={styles.dateHeader}>{item.title}</Text>;
            }
            const a = item.data!;
            const group = groupsQuery.data?.find((g) => g.id === a.groupId);
            return (
              <Pressable
                testID={`activity-${a.id}`}
                style={styles.row}
                onPress={() => a.groupId && router.push({ pathname: '/tent/[id]', params: { id: a.groupId } })}
              >
                <View style={styles.rowIcon}>{activityIcon(a)}</View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowText} numberOfLines={2}>
                    {activityLabel(a)}
                    {a.message ? <Text style={styles.rowMsg}> · {a.message}</Text> : null}
                  </Text>
                  <Text style={styles.rowMeta}>
                    {group?.name ?? 'Tent'} · {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}
                  </Text>
                </View>
              </Pressable>
            );
          }}
        />
      )}

      {actQuery.isFetching && !actQuery.isLoading ? <ActivityIndicator color={theme.primary} style={{ position: 'absolute', bottom: 100, alignSelf: 'center' }} /> : null}

      <FAB onPress={() => router.push('/(tabs)/tents')} testID="home-fab" />
    </SafeContainer>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 10 },
  greeting: { color: theme.textMuted, fontSize: 13 },
  name: { color: theme.text, fontSize: 22, fontWeight: '800', marginTop: -2 },
  netPill: { marginHorizontal: 16, borderRadius: radii.lg, padding: spacing[4], borderWidth: 1, marginTop: 4 },
  netLabel: { color: theme.textMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  netHint: { color: theme.textMuted, fontSize: 11, marginTop: 4 },
  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: '700', marginTop: spacing[5], marginLeft: 20, marginBottom: 8 },
  dateHeader: { color: theme.textMuted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing[3], marginBottom: 4 },
  row: { flexDirection: 'row', gap: 12, padding: 12, backgroundColor: colors.surfaceDark2, borderRadius: radii.md, marginBottom: 8 },
  rowIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surfaceDark3, alignItems: 'center', justifyContent: 'center' },
  rowText: { color: theme.text, fontSize: 14, fontWeight: '600' },
  rowMsg: { color: theme.textMuted, fontWeight: '400' },
  rowMeta: { color: theme.textMuted, fontSize: 11, marginTop: 2 },
});
