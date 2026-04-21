import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { formatDistanceToNow } from 'date-fns';
import { SafeContainer } from '../../src/components/layout/SafeContainer';
import { useAuthStore } from '../../src/stores/authStore';
import { useUIStore } from '../../src/stores/uiStore';
import { groupsApi } from '../../src/api/groups';
import { authApi } from '../../src/api/auth';
import { theme, colors, radii, spacing } from '../../src/theme/tokens';
import { Avatar } from '../../src/components/shared/Avatar';
import { AmountText } from '../../src/components/shared/AmountText';
import { SkeletonCard } from '../../src/components/shared/SkeletonRow';
import { EmptyState } from '../../src/components/shared/EmptyState';
import { ErrorState } from '../../src/components/shared/ErrorState';
import { BottomSheet } from '../../src/components/shared/BottomSheet';
import { TentIcon, PlusStakeIcon, ChevronRight, MembersIcon, XIcon } from '../../src/components/shared/icons';
import { errMsg } from '../../src/api/client';
import type { Group } from '../../src/api/types';

export default function Tents() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const showToast = useUIStore((s) => s.showToast);
  const qc = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [inviteEmails, setInviteEmails] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState('');

  const groupsQuery = useQuery({
    queryKey: ['groups', user?.id],
    queryFn: () => groupsApi.listByUser(user!.id),
    enabled: !!user,
  });

  const createMut = useMutation({
    mutationFn: async () => {
      // Resolve invited emails to userIds via validateUser
      const invited = await Promise.all(inviteEmails.map((e) => authApi.validateUser(e).catch(() => null)));
      const members = [
        { userId: user!.id, status: 'ACTIVE' as const, owner: true, admin: true, addedBy: user!.id },
        ...invited.filter(Boolean).map((u) => ({ userId: u!.id, status: 'INVITED' as const, addedBy: user!.id })),
      ];
      return groupsApi.create({ name, description, members, userStats: {} } as any);
    },
    onSuccess: (g) => {
      qc.invalidateQueries({ queryKey: ['groups', user?.id] });
      setCreateOpen(false); setName(''); setDescription(''); setInviteEmails([]);
      showToast(`Tent pitched · ${g.name}`, 'success');
      router.push({ pathname: '/tent/[id]', params: { id: g.id } });
    },
    onError: (e: any) => showToast(errMsg(e), 'error'),
  });

  const addEmail = () => {
    const e = emailInput.trim();
    if (!e) return;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { showToast('Not a valid email', 'error'); return; }
    if (inviteEmails.includes(e)) return;
    setInviteEmails((xs) => [...xs, e]);
    setEmailInput('');
  };

  const renderItem = ({ item }: { item: Group }) => {
    const bal = user ? (item.userStats?.[user.id]?.balance ?? 0) : 0;
    const memCount = (item.members ?? []).filter((m) => m.status === 'ACTIVE' || m.status === 'INVITED').length;
    const balLabel = Math.abs(bal) < 0.01 ? 'Even ground' : bal > 0 ? 'Camp credit' : 'Camp debt';
    return (
      <Pressable
        testID={`tent-card-${item.id}`}
        onPress={() => router.push({ pathname: '/tent/[id]', params: { id: item.id } })}
        style={styles.card}
      >
        <View style={styles.cardIcon}><TentIcon size={22} color={colors.primary400} /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
            <MembersIcon size={12} color={theme.textMuted} />
            <Text style={styles.cardMeta}>
              {memCount} tentmate{memCount === 1 ? '' : 's'}
              {item.updatedAt ? ` · ${formatDistanceToNow(new Date(item.updatedAt), { addSuffix: true })}` : ''}
            </Text>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <AmountText amount={Math.abs(bal)} size="md" bold semantic={false} style={{ color: Math.abs(bal) < 0.01 ? theme.textMuted : bal > 0 ? colors.positive : colors.negative }} />
          <Text style={styles.cardBalLabel}>{balLabel}</Text>
        </View>
        <ChevronRight />
      </Pressable>
    );
  };

  return (
    <SafeContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Your tents</Text>
        <Pressable testID="new-tent-btn" onPress={() => setCreateOpen(true)} style={styles.newBtn}>
          <PlusStakeIcon size={16} color="#fff" strokeWidth={2.5} />
          <Text style={styles.newText}>Pitch</Text>
        </Pressable>
      </View>

      {groupsQuery.isLoading ? (
        <View style={{ paddingHorizontal: 16 }}>
          <SkeletonCard lines={2} /><SkeletonCard lines={2} /><SkeletonCard lines={2} />
        </View>
      ) : groupsQuery.error ? (
        <ErrorState message={errMsg(groupsQuery.error)} onRetry={() => groupsQuery.refetch()} testID="tents-error" />
      ) : !groupsQuery.data || groupsQuery.data.length === 0 ? (
        <EmptyState
          icon={<TentIcon size={52} color={colors.gray500} />}
          title="No tents yet"
          subtitle="Gather your people under one roof."
          ctaLabel="Pitch a tent"
          onCta={() => setCreateOpen(true)}
          testID="tents-empty"
        />
      ) : (
        <FlatList
          testID="tents-list"
          data={groupsQuery.data}
          keyExtractor={(g) => g.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
          refreshControl={<RefreshControl refreshing={groupsQuery.isFetching && !groupsQuery.isLoading} onRefresh={() => groupsQuery.refetch()} tintColor={theme.primary} />}
        />
      )}

      <BottomSheet visible={createOpen} onClose={() => setCreateOpen(false)} title="Pitch a tent" testID="new-tent-sheet" height={580}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
            <Text style={styles.fieldLabel}>Tent name</Text>
            <TextInput
              testID="new-tent-name"
              value={name} onChangeText={setName}
              placeholder="Goa trip · Flat 4B · Friday dinners"
              placeholderTextColor={colors.gray500}
              style={styles.input}
            />

            <View style={{ height: 14 }} />
            <Text style={styles.fieldLabel}>Description (optional)</Text>
            <TextInput
              testID="new-tent-description"
              value={description} onChangeText={setDescription}
              placeholder="What brings this camp together?"
              placeholderTextColor={colors.gray500}
              style={styles.input}
            />

            <View style={{ height: 18 }} />
            <Text style={styles.fieldLabel}>Invite tentmates (email)</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                testID="new-tent-invite-email"
                value={emailInput} onChangeText={setEmailInput}
                placeholder="name@email.com"
                placeholderTextColor={colors.gray500}
                keyboardType="email-address"
                autoCapitalize="none"
                onSubmitEditing={addEmail}
                style={[styles.input, { flex: 1 }]}
              />
              <Pressable testID="new-tent-add-invite" onPress={addEmail} style={styles.addSmall}>
                <PlusStakeIcon size={18} color="#fff" />
              </Pressable>
            </View>

            {inviteEmails.length > 0 ? (
              <View style={{ marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {inviteEmails.map((e) => (
                  <View key={e} style={styles.chip}>
                    <Text style={styles.chipText}>{e}</Text>
                    <Pressable onPress={() => setInviteEmails((xs) => xs.filter((x) => x !== e))} testID={`invite-remove-${e}`}>
                      <XIcon size={14} color={theme.textMuted} />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}

            <Pressable
              testID="new-tent-submit"
              disabled={!name.trim() || createMut.isPending}
              onPress={() => createMut.mutate()}
              style={[styles.primaryBtn, (!name.trim() || createMut.isPending) && { opacity: 0.6 }]}
            >
              <Text style={styles.primaryText}>{createMut.isPending ? 'Pitching…' : 'Pitch tent'}</Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </BottomSheet>
    </SafeContainer>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 4, paddingBottom: 12 },
  title: { color: theme.text, fontSize: 26, fontWeight: '800' },
  newBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primary600, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.full },
  newText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: colors.surfaceDark2, borderRadius: radii.md, marginBottom: 10, borderWidth: 1, borderColor: colors.gray800 },
  cardIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary900, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { color: theme.text, fontSize: 15, fontWeight: '700' },
  cardMeta: { color: theme.textMuted, fontSize: 12 },
  cardBalLabel: { color: theme.textMuted, fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 2 },
  fieldLabel: { color: theme.textMuted, fontSize: 12, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 },
  input: { backgroundColor: colors.surfaceDark3, color: theme.text, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radii.md, fontSize: 15, borderWidth: 1, borderColor: colors.gray800 },
  addSmall: { backgroundColor: colors.primary600, width: 44, height: 44, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surfaceDark3, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 10 },
  chipText: { color: theme.text, fontSize: 12 },
  primaryBtn: { marginTop: 20, backgroundColor: colors.primary600, paddingVertical: 14, borderRadius: radii.md, alignItems: 'center' },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
