import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { BottomSheet } from '../shared/BottomSheet';
import { AmountText } from '../shared/AmountText';
import { Avatar } from '../shared/Avatar';
import { CATEGORY_ICON, CheckIcon, ReceiptScrollIcon } from '../shared/icons';
import { theme, colors, radii, spacing } from '../../theme/tokens';
import { CATEGORY_ORDER, VOCAB, type CategoryKey } from '../../utils/vocabulary';
import { matchCategory } from '../../utils/categoryMatcher';
import { toPaise, toRupees, formatAmount } from '../../utils/currency';
import { calculateSplit, type SplitMethod } from '../../utils/splitCalculator';
import { transactionsApi } from '../../api/transactions';
import { authApi } from '../../api/auth';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { errMsg } from '../../api/client';
import type { Group, GroupMember, Transaction } from '../../api/types';

interface Props {
  visible: boolean;
  onClose: () => void;
  group: Group;
  existingTransactions?: Transaction[]; // for smart-split suggestion
}

const METHOD_LABEL: Record<SplitMethod, string> = {
  EQUAL: 'Equal', SHARES: 'Shares', PERCENT: '%', EXACT: 'Exact',
};

export function AddExpenseSheet({ visible, onClose, group, existingTransactions = [] }: Props) {
  const user = useAuthStore((s) => s.user);
  const showToast = useUIStore((s) => s.showToast);
  const qc = useQueryClient();

  const activeMembers = useMemo(() => (group.members ?? []).filter((m) => m.status === 'ACTIVE' || m.status === 'INVITED'), [group.members]);

  // fetch member names
  const memberQueries = useQuery({
    queryKey: ['memberNames', group.id, activeMembers.map((m) => m.userId).sort().join(',')],
    queryFn: async () => {
      const names: Record<string, string> = {};
      for (const m of activeMembers) {
        if (m.nickname) { names[m.userId] = m.nickname; continue; }
        if (m.userId === user?.id) { names[m.userId] = user.name; continue; }
        try { const u = await authApi.getUserById(m.userId); names[m.userId] = u.name ?? u.email; } catch { names[m.userId] = m.userId.slice(0, 6); }
      }
      return names;
    },
    enabled: visible && activeMembers.length > 0,
  });
  const names = memberQueries.data ?? {};

  const [amount, setAmount] = useState('0');
  const [step, setStep] = useState<0 | 1>(0);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CategoryKey>('OTHER');
  const [payerId, setPayerId] = useState(user?.id ?? '');
  const [participants, setParticipants] = useState<string[]>(activeMembers.map((m) => m.userId));
  const [method, setMethod] = useState<SplitMethod>('EQUAL');
  const [values, setValues] = useState<Record<string, number>>({});

  useEffect(() => {
    if (visible) {
      setAmount('0'); setStep(0); setDescription(''); setCategory('OTHER');
      setPayerId(user?.id ?? '');
      setParticipants(activeMembers.map((m) => m.userId));
      setMethod('EQUAL'); setValues({});
    }
  }, [visible, user, activeMembers]);

  // Smart category on description change
  useEffect(() => {
    const matched = matchCategory(description);
    if (matched) setCategory(matched);
  }, [description]);

  const totalPaise = toPaise(parseFloat(amount) || 0);
  const splitResult = useMemo(() => calculateSplit({ method, totalPaise, participants, values }), [method, totalPaise, participants, values]);

  // Smart-split suggestion (between user & one other, ≥3 past)
  const smartSuggestion = useMemo(() => {
    if (!user || participants.length !== 2) return null;
    const other = participants.find((p) => p !== user.id);
    if (!other) return null;
    const past = existingTransactions.filter((t) =>
      t.category === category &&
      (t.splitDetails ?? []).some((s) => s.userId === user.id) &&
      (t.splitDetails ?? []).some((s) => s.userId === other)
    );
    if (past.length < 3) return null;
    let me = 0, you = 0;
    for (const t of past) {
      me += t.splitDetails.find((s) => s.userId === user.id)?.amount ?? 0;
      you += t.splitDetails.find((s) => s.userId === other)?.amount ?? 0;
    }
    const total = me + you;
    if (total <= 0) return null;
    const myPct = Math.round((me / total) * 100);
    return { other, myPct, otherPct: 100 - myPct };
  }, [user, participants, existingTransactions, category]);

  const applySuggestion = () => {
    if (!smartSuggestion || !user) return;
    setMethod('PERCENT');
    setValues({ [user.id]: smartSuggestion.myPct, [smartSuggestion.other]: smartSuggestion.otherPct });
  };

  const create = useMutation({
    mutationFn: () => {
      const tx: Transaction = {
        groupId: group.id,
        type: 'EXPENSE',
        category,
        payerId,
        totalAmount: toRupees(totalPaise),
        description: description.trim() || VOCAB.categories[category],
        createdBy: user!.id,
        splitDetails: splitResult.splits.map((s) => ({ userId: s.userId, amount: toRupees(s.amount) })),
      };
      return transactionsApi.create(tx);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions', group.id] });
      qc.invalidateQueries({ queryKey: ['groups', user?.id] });
      qc.invalidateQueries({ queryKey: ['activities'] });
      qc.invalidateQueries({ queryKey: ['settlement', group.id] });
      showToast(`Tented! ${formatAmount(toRupees(totalPaise))} split ${participants.length} ways`, 'success');
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onClose();
    },
    onError: (e: any) => showToast(errMsg(e), 'error'),
  });

  const toggleParticipant = (uid: string) => {
    setParticipants((ps) => ps.includes(uid) ? ps.filter((x) => x !== uid) : [...ps, uid]);
  };

  const valid = totalPaise > 0 && description.trim().length > 0 && participants.length > 0 && splitResult.valid && payerId;

  // Numpad
  const pressKey = (k: string) => {
    setAmount((prev) => {
      if (k === '⌫') return prev.length <= 1 ? '0' : prev.slice(0, -1);
      if (k === '.') return prev.includes('.') ? prev : prev + '.';
      if (prev === '0') return k;
      if (prev.includes('.') && prev.split('.')[1].length >= 2) return prev;
      return prev + k;
    });
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Tent it" testID="add-expense-sheet" height={Platform.OS === 'web' ? 720 : undefined as any}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {step === 0 ? (
          <View style={styles.numpadWrap}>
            <Text style={styles.bigAmount} testID="amount-display">₹{amount}</Text>
            <Text style={styles.hint}>How much did it cost?</Text>
            <View style={styles.numpad}>
              {['1','2','3','4','5','6','7','8','9','.','0','⌫'].map((k) => (
                <Pressable key={k} testID={`key-${k}`} onPress={() => pressKey(k)} style={({ pressed }) => [styles.key, pressed && { backgroundColor: colors.surfaceDark3 }]}>
                  <Text style={styles.keyText}>{k}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              testID="amount-next"
              disabled={totalPaise <= 0}
              onPress={() => setStep(1)}
              style={[styles.nextBtn, totalPaise <= 0 && { opacity: 0.4 }]}
            >
              <Text style={styles.nextText}>Next</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <Pressable onPress={() => setStep(0)} testID="back-to-amount"><Text style={styles.link}>← Edit amount</Text></Pressable>
              <AmountText amount={toRupees(totalPaise)} size="xl" bold />
            </View>

            <Text style={styles.label}>What was it for?</Text>
            <TextInput
              testID="desc-input"
              autoFocus
              value={description}
              onChangeText={setDescription}
              placeholder="Dinner at Taj · Uber to airport"
              placeholderTextColor={colors.gray500}
              style={styles.input}
            />

            <Text style={[styles.label, { marginTop: 14 }]}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {CATEGORY_ORDER.map((c) => {
                  const Icon = CATEGORY_ICON[c];
                  const active = c === category;
                  return (
                    <Pressable
                      key={c}
                      testID={`cat-${c}`}
                      onPress={() => setCategory(c)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Icon size={14} color={active ? '#fff' : theme.textMuted} />
                      <Text style={[styles.chipText, active && { color: '#fff' }]}>{VOCAB.categories[c]}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            <Text style={[styles.label, { marginTop: 16 }]}>Paid by</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {activeMembers.map((m) => {
                  const active = m.userId === payerId;
                  return (
                    <Pressable key={m.userId} testID={`payer-${m.userId}`} onPress={() => setPayerId(m.userId)} style={[styles.memberChip, active && styles.memberChipActive]}>
                      <Avatar name={names[m.userId] ?? '?'} size={22} />
                      <Text style={[styles.chipText, active && { color: '#fff' }]}>{m.userId === user?.id ? 'You' : (names[m.userId] ?? '…')}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            <Text style={[styles.label, { marginTop: 16 }]}>Split between</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
              {activeMembers.map((m) => {
                const active = participants.includes(m.userId);
                return (
                  <Pressable key={m.userId} testID={`participant-${m.userId}`} onPress={() => toggleParticipant(m.userId)} style={[styles.memberChip, active && styles.memberChipActive]}>
                    <Avatar name={names[m.userId] ?? '?'} size={22} />
                    <Text style={[styles.chipText, active && { color: '#fff' }]}>{m.userId === user?.id ? 'You' : (names[m.userId] ?? '…')}</Text>
                    {active ? <CheckIcon size={14} color="#fff" /> : null}
                  </Pressable>
                );
              })}
            </View>

            {smartSuggestion ? (
              <Pressable testID="smart-suggestion" onPress={applySuggestion} style={styles.suggestion}>
                <Text style={styles.suggestionText}>
                  You usually split <Text style={{ fontWeight: '800' }}>{smartSuggestion.myPct}/{smartSuggestion.otherPct}</Text> with {names[smartSuggestion.other] ?? 'them'} for {VOCAB.categories[category]}. Apply?
                </Text>
              </Pressable>
            ) : null}

            <Text style={[styles.label, { marginTop: 16 }]}>Split method</Text>
            <View style={styles.segmented}>
              {(['EQUAL', 'SHARES', 'PERCENT', 'EXACT'] as SplitMethod[]).map((m) => {
                const active = m === method;
                return (
                  <Pressable key={m} testID={`method-${m}`} onPress={() => { setMethod(m); setValues({}); }} style={[styles.segItem, active && styles.segItemActive]}>
                    <Text style={[styles.segText, active && { color: '#fff', fontWeight: '700' }]}>{METHOD_LABEL[m]}</Text>
                  </Pressable>
                );
              })}
            </View>

            {method !== 'EQUAL' ? (
              <View style={{ marginTop: 10 }}>
                {participants.map((uid) => (
                  <View key={uid} style={styles.splitRow}>
                    <Avatar name={names[uid] ?? '?'} size={28} />
                    <Text style={{ color: theme.text, flex: 1, marginLeft: 8 }}>{uid === user?.id ? 'You' : (names[uid] ?? '…')}</Text>
                    <TextInput
                      testID={`val-${uid}`}
                      style={styles.valueInput}
                      keyboardType="numeric"
                      value={String(values[uid] ?? '')}
                      onChangeText={(v) => setValues((x) => ({ ...x, [uid]: parseFloat(v) || 0 }))}
                      placeholder={method === 'PERCENT' ? '0%' : method === 'SHARES' ? '0' : '0.00'}
                      placeholderTextColor={colors.gray500}
                    />
                  </View>
                ))}
              </View>
            ) : null}

            {/* Split preview */}
            <View style={styles.previewBox}>
              {splitResult.splits.map((s) => (
                <View key={s.userId} style={styles.previewRow}>
                  <Text style={styles.previewName}>{s.userId === user?.id ? 'You' : (names[s.userId] ?? '…')}</Text>
                  <AmountText amount={toRupees(s.amount)} size="sm" bold />
                </View>
              ))}
              <View style={styles.previewTotal}>
                <Text style={[styles.previewName, { color: splitResult.valid ? colors.positive : colors.warning }]}>
                  {splitResult.valid ? '✓ Allocated' : (splitResult.error ?? 'Incomplete')}
                </Text>
                <AmountText amount={toRupees(totalPaise - Math.max(splitResult.remainingPaise, 0))} size="sm" bold style={{ color: splitResult.valid ? colors.positive : colors.warning }} />
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <Pressable testID="receipt-btn" style={styles.receiptBtn} onPress={() => showToast('Receipt capture coming soon', 'info')}>
                <ReceiptScrollIcon size={18} />
                <Text style={styles.receiptText}>Receipt</Text>
              </Pressable>
              <Pressable
                testID="submit-expense"
                disabled={!valid || create.isPending}
                onPress={() => create.mutate()}
                style={[styles.submit, (!valid || create.isPending) && { opacity: 0.4 }]}
              >
                <Text style={styles.submitText}>{create.isPending ? 'Tenting…' : 'Add to tent'}</Text>
              </Pressable>
            </View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  numpadWrap: { flex: 1, alignItems: 'center', padding: 24 },
  bigAmount: { color: theme.text, fontSize: 56, fontWeight: '800', letterSpacing: -1, marginTop: 6 },
  hint: { color: theme.textMuted, fontSize: 13, marginTop: 2 },
  numpad: { width: '100%', maxWidth: 340, flexDirection: 'row', flexWrap: 'wrap', marginTop: 24, gap: 10, justifyContent: 'center' },
  key: { width: '30%', aspectRatio: 1.8, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, backgroundColor: colors.surfaceDark2 },
  keyText: { color: theme.text, fontSize: 22, fontWeight: '600' },
  nextBtn: { marginTop: 18, backgroundColor: colors.primary600, paddingHorizontal: 40, paddingVertical: 14, borderRadius: radii.full },
  nextText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  label: { color: theme.textMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  input: { backgroundColor: colors.surfaceDark3, color: theme.text, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radii.md, fontSize: 15, borderWidth: 1, borderColor: colors.gray800, marginTop: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.surfaceDark3, borderWidth: 1, borderColor: colors.gray800 },
  chipActive: { backgroundColor: colors.primary600, borderColor: colors.primary600 },
  chipText: { color: theme.text, fontSize: 12, fontWeight: '600' },
  memberChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.surfaceDark3, borderWidth: 1, borderColor: colors.gray800 },
  memberChipActive: { backgroundColor: colors.primary700, borderColor: colors.primary500 },
  segmented: { flexDirection: 'row', backgroundColor: colors.surfaceDark3, borderRadius: radii.md, padding: 4, marginTop: 6 },
  segItem: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radii.sm },
  segItemActive: { backgroundColor: colors.primary600 },
  segText: { color: theme.textMuted, fontSize: 13 },
  splitRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  valueInput: { backgroundColor: colors.surfaceDark3, color: theme.text, paddingHorizontal: 10, paddingVertical: 8, borderRadius: radii.sm, fontSize: 13, minWidth: 90, textAlign: 'right', borderWidth: 1, borderColor: colors.gray800 },
  previewBox: { marginTop: 12, padding: 12, borderRadius: radii.md, backgroundColor: colors.surfaceDark3, borderWidth: 1, borderColor: colors.gray800 },
  previewRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  previewName: { color: theme.text, fontSize: 13 },
  previewTotal: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 8, marginTop: 4, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.gray700 },
  receiptBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radii.md, borderWidth: 1, borderColor: colors.gray700 },
  receiptText: { color: theme.text, fontWeight: '600', fontSize: 13 },
  submit: { flex: 1, backgroundColor: colors.primary600, paddingVertical: 12, borderRadius: radii.md, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  link: { color: colors.primary400, fontSize: 13, fontWeight: '600' },
  suggestion: { marginTop: 10, padding: 12, borderRadius: radii.md, backgroundColor: colors.primary900, borderWidth: 1, borderColor: colors.primary700 },
  suggestionText: { color: theme.text, fontSize: 13, lineHeight: 18 },
});
