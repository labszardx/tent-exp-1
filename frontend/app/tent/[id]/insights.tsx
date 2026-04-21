import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, Pressable } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import Svg, { Circle, Path, G, Rect, Text as SvgText, Line } from 'react-native-svg';
import { SafeContainer } from '../../../src/components/layout/SafeContainer';
import { useAuthStore } from '../../../src/stores/authStore';
import { transactionsApi } from '../../../src/api/transactions';
import { groupsApi } from '../../../src/api/groups';
import { theme, colors, radii, spacing } from '../../../src/theme/tokens';
import { AmountText } from '../../../src/components/shared/AmountText';
import { SkeletonCard } from '../../../src/components/shared/SkeletonRow';
import { EmptyState } from '../../../src/components/shared/EmptyState';
import { ChevronLeft, TrailIcon, CATEGORY_ICON } from '../../../src/components/shared/icons';
import { VOCAB, CATEGORY_ORDER } from '../../../src/utils/vocabulary';
import type { Transaction } from '../../../src/api/types';

const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#38bdf8', '#f43f5e', '#a855f7', '#ec4899'];

export default function Insights() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const txQuery = useQuery({ queryKey: ['transactions', id], queryFn: () => transactionsApi.getByGroup(String(id)), enabled: !!id });
  const groupQuery = useQuery({ queryKey: ['group', id], queryFn: () => groupsApi.getById(String(id)), enabled: !!id });

  const byCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of (txQuery.data ?? [])) {
      if (t.type !== 'EXPENSE') continue;
      map[t.category] = (map[t.category] ?? 0) + (t.totalAmount ?? 0);
    }
    return CATEGORY_ORDER.map((c) => ({ key: c, value: map[c] ?? 0 })).filter((x) => x.value > 0);
  }, [txQuery.data]);

  const monthly = useMemo(() => {
    const now = new Date();
    const res: Array<{ label: string; total: number; mine: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = subMonths(now, i);
      const s = startOfMonth(d); const e = endOfMonth(d);
      const rows = (txQuery.data ?? []).filter((t) => {
        if (t.type !== 'EXPENSE' || !t.createdAt) return false;
        const dt = new Date(t.createdAt);
        return dt >= s && dt <= e;
      });
      const total = rows.reduce((x, t) => x + (t.totalAmount ?? 0), 0);
      const mine = rows.reduce((x, t) => x + (t.splitDetails?.find((sp) => sp.userId === user?.id)?.amount ?? 0), 0);
      res.push({ label: format(d, 'MMM'), total, mine });
    }
    return res;
  }, [txQuery.data, user]);

  const topSpender = useMemo(() => {
    const now = new Date();
    const rows = (txQuery.data ?? []).filter((t) => {
      if (t.type !== 'EXPENSE' || !t.createdAt) return false;
      return new Date(t.createdAt) >= startOfMonth(now);
    });
    const totals: Record<string, number> = {};
    for (const t of rows) { totals[t.payerId] = (totals[t.payerId] ?? 0) + (t.totalAmount ?? 0); }
    const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    if (!entries.length) return null;
    const [uid, amt] = entries[0];
    const member = groupQuery.data?.members?.find((m) => m.userId === uid);
    return { uid, amt, name: member?.nickname ?? (uid === user?.id ? 'You' : uid.slice(0, 6)) };
  }, [txQuery.data, groupQuery.data, user]);

  const totalAll = byCategory.reduce((s, x) => s + x.value, 0);
  const noData = !txQuery.isLoading && (!txQuery.data || txQuery.data.filter((t) => t.type === 'EXPENSE').length === 0);

  const maxMonthly = Math.max(1, ...monthly.map((m) => m.total));
  const width = Dimensions.get('window').width - 64;

  return (
    <SafeContainer>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} style={{ padding: 6 }} testID="insights-back"><ChevronLeft size={24} color={theme.text} /></Pressable>
        <Text style={styles.title}>Trail map</Text>
        <View style={{ width: 32 }} />
      </View>

      {txQuery.isLoading ? (
        <View style={{ padding: 16 }}><SkeletonCard lines={4} /><SkeletonCard lines={4} /></View>
      ) : noData ? (
        <EmptyState icon={<TrailIcon size={52} color={colors.gray500} />} title="No trail to map yet" subtitle="Add expenses to see your patterns." />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100, gap: 14 }}>
          {/* Spend by category — donut */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Spend by category</Text>
            <View style={{ alignItems: 'center', marginTop: 8 }}>
              <Donut segments={byCategory.map((x, i) => ({ value: x.value, color: CHART_COLORS[i % CHART_COLORS.length] }))} total={totalAll} />
            </View>
            <View style={{ marginTop: 12 }}>
              {byCategory.map((x, i) => {
                const Icon = CATEGORY_ICON[x.key];
                return (
                  <View key={x.key} style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }]} />
                    <Icon size={14} color={theme.textMuted} />
                    <Text style={styles.legendLabel}>{VOCAB.categories[x.key]}</Text>
                    <View style={{ flex: 1 }} />
                    <AmountText amount={x.value} size="sm" bold />
                  </View>
                );
              })}
            </View>
          </View>

          {/* Month-over-month bars */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Last 6 months</Text>
            <Svg width={width} height={150} style={{ marginTop: 10 }}>
              {monthly.map((m, i) => {
                const bw = (width - 10) / monthly.length;
                const x = i * bw + 5;
                const totalH = (m.total / maxMonthly) * 110;
                const mineH = (m.mine / maxMonthly) * 110;
                return (
                  <G key={m.label}>
                    <Rect x={x + bw * 0.15} y={120 - totalH} width={bw * 0.7} height={totalH} fill={colors.primary700} rx={4} />
                    <Rect x={x + bw * 0.15} y={120 - mineH} width={bw * 0.7} height={mineH} fill={colors.primary400} rx={4} />
                    <SvgText x={x + bw / 2} y={140} fill={colors.gray500} fontSize={10} textAnchor="middle">{m.label}</SvgText>
                  </G>
                );
              })}
            </Svg>
            <View style={{ flexDirection: 'row', gap: 14, marginTop: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><View style={[styles.legendDot, { backgroundColor: colors.primary700 }]} /><Text style={styles.legendSmall}>Total</Text></View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><View style={[styles.legendDot, { backgroundColor: colors.primary400 }]} /><Text style={styles.legendSmall}>Your share</Text></View>
            </View>
          </View>

          {/* Top spender */}
          {topSpender ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Top spender this month</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
                <View style={styles.spenderDot}><Text style={{ color: '#fff', fontWeight: '800' }}>{topSpender.name[0]?.toUpperCase()}</Text></View>
                <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700', flex: 1 }}>{topSpender.name}</Text>
                <AmountText amount={topSpender.amt} size="lg" bold />
              </View>
            </View>
          ) : null}
        </ScrollView>
      )}
    </SafeContainer>
  );
}

function Donut({ segments, total }: { segments: { value: number; color: string }[]; total: number }) {
  const size = 180;
  const stroke = 22;
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  let offset = 0;
  return (
    <Svg width={size} height={size}>
      <G rotation={-90} origin={`${size/2}, ${size/2}`}>
        {segments.map((s, i) => {
          const len = (s.value / total) * C;
          const el = (
            <Circle
              key={i}
              cx={size/2} cy={size/2} r={r}
              stroke={s.color} strokeWidth={stroke} fill="none"
              strokeDasharray={`${len} ${C - len}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })}
      </G>
      <SvgText x={size/2} y={size/2 - 4} fill={theme.textMuted} fontSize={11} textAnchor="middle">Total</SvgText>
      <SvgText x={size/2} y={size/2 + 16} fill={theme.text} fontSize={18} fontWeight="800" textAnchor="middle">₹{total.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</SvgText>
    </Svg>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6 },
  title: { flex: 1, color: theme.text, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  card: { padding: spacing[4], borderRadius: radii.lg, backgroundColor: colors.surfaceDark2, borderWidth: 1, borderColor: colors.gray800 },
  cardTitle: { color: theme.text, fontSize: 14, fontWeight: '700' },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { color: theme.text, fontSize: 13 },
  legendSmall: { color: theme.textMuted, fontSize: 11 },
  spenderDot: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary700, alignItems: 'center', justifyContent: 'center' },
});
