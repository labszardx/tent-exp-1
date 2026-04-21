import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { format } from 'date-fns';
import { SafeContainer } from '../../src/components/layout/SafeContainer';
import { useAuthStore } from '../../src/stores/authStore';
import { useUIStore } from '../../src/stores/uiStore';
import { transactionsApi } from '../../src/api/transactions';
import { theme, colors, radii, spacing } from '../../src/theme/tokens';
import { AmountText } from '../../src/components/shared/AmountText';
import { SkeletonCard } from '../../src/components/shared/SkeletonRow';
import { Avatar } from '../../src/components/shared/Avatar';
import { CATEGORY_ICON, ChevronLeft } from '../../src/components/shared/icons';
import { VOCAB } from '../../src/utils/vocabulary';

export default function ExpenseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const showToast = useUIStore((s) => s.showToast);

  const txQuery = useQuery({ queryKey: ['transaction', id], queryFn: () => transactionsApi.getById(String(id)), enabled: !!id });
  const tx = txQuery.data;
  const Icon = tx ? (CATEGORY_ICON[(tx.category as any) ?? 'OTHER'] ?? CATEGORY_ICON.OTHER) : CATEGORY_ICON.OTHER;

  return (
    <SafeContainer>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} style={{ padding: 6 }} testID="exp-back"><ChevronLeft size={24} color={theme.text} /></Pressable>
        <Text style={styles.title}>Expense</Text>
        <View style={{ width: 32 }} />
      </View>
      {txQuery.isLoading || !tx ? (
        <View style={{ padding: 16 }}><SkeletonCard lines={5} /></View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <View style={styles.hero}>
            <View style={styles.heroIcon}><Icon size={26} color="#fff" /></View>
            <Text style={styles.heroDesc}>{tx.description || VOCAB.categories[(tx.category as any) ?? 'OTHER']}</Text>
            <AmountText amount={tx.totalAmount} size="3xl" bold />
            <Text style={styles.heroMeta}>
              {tx.type === 'SETTLEMENT' ? 'Settlement' : VOCAB.categories[(tx.category as any) ?? 'OTHER']}
              {tx.createdAt ? ` · ${format(new Date(tx.createdAt), 'EEE, MMM d yyyy')}` : ''}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>{tx.type === 'SETTLEMENT' ? 'Transfer' : 'Split'}</Text>
          <View style={styles.card}>
            <Text style={styles.rowLabel}>Paid by</Text>
            <Text style={styles.rowValue}>{tx.payerId === user?.id ? 'You' : tx.payerId.slice(0, 10)}</Text>
          </View>
          <View style={[styles.card, { marginTop: 8 }]}>
            {(tx.splitDetails ?? []).map((s) => (
              <View key={s.userId} style={styles.splitRow}>
                <Avatar name={s.userId === user?.id ? user?.name : s.userId.slice(0, 6)} size={28} />
                <Text style={styles.splitName}>{s.userId === user?.id ? 'You' : s.userId.slice(0, 10)}</Text>
                <AmountText amount={s.amount} size="md" bold />
              </View>
            ))}
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
            <Pressable testID="exp-edit" onPress={() => showToast('Edit coming soon (backend needed)', 'info')} style={styles.editBtn}>
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
            <Pressable testID="exp-delete" onPress={() => showToast('Delete coming soon (backend needed)', 'info')} style={styles.delBtn}>
              <Text style={styles.delText}>Burn from log</Text>
            </Pressable>
          </View>
        </ScrollView>
      )}
    </SafeContainer>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6 },
  title: { flex: 1, color: theme.text, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  hero: { alignItems: 'center', padding: spacing[5], backgroundColor: colors.surfaceDark2, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.gray800 },
  heroIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary600, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  heroDesc: { color: theme.text, fontSize: 18, fontWeight: '700', marginBottom: 6 },
  heroMeta: { color: theme.textMuted, fontSize: 12, marginTop: 4 },
  sectionTitle: { color: theme.textMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginTop: spacing[5], marginBottom: 8 },
  card: { padding: 12, borderRadius: radii.md, backgroundColor: colors.surfaceDark2, borderWidth: 1, borderColor: colors.gray800 },
  rowLabel: { color: theme.textMuted, fontSize: 12, fontWeight: '600' },
  rowValue: { color: theme.text, fontSize: 14, fontWeight: '600', marginTop: 2 },
  splitRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  splitName: { color: theme.text, fontSize: 14, flex: 1, fontWeight: '600' },
  editBtn: { flex: 1, paddingVertical: 12, borderRadius: radii.md, borderWidth: 1, borderColor: colors.gray700, alignItems: 'center' },
  editText: { color: theme.text, fontWeight: '600' },
  delBtn: { flex: 1, paddingVertical: 12, borderRadius: radii.md, borderWidth: 1, borderColor: colors.negative, alignItems: 'center' },
  delText: { color: colors.negative, fontWeight: '600' },
});
