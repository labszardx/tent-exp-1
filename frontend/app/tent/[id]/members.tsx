import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeContainer } from '../../../src/components/layout/SafeContainer';
import { useAuthStore } from '../../../src/stores/authStore';
import { useUIStore } from '../../../src/stores/uiStore';
import { groupsApi } from '../../../src/api/groups';
import { authApi } from '../../../src/api/auth';
import { theme, colors, radii, spacing } from '../../../src/theme/tokens';
import { Avatar } from '../../../src/components/shared/Avatar';
import { SkeletonCard } from '../../../src/components/shared/SkeletonRow';
import { BottomSheet } from '../../../src/components/shared/BottomSheet';
import { ChevronLeft, PlusStakeIcon, XIcon } from '../../../src/components/shared/icons';
import { errMsg } from '../../../src/api/client';

export default function Members() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const showToast = useUIStore((s) => s.showToast);
  const qc = useQueryClient();
  const [addOpen, setAddOpen] = useState(false);
  const [email, setEmail] = useState('');

  const groupQuery = useQuery({ queryKey: ['group', id], queryFn: () => groupsApi.getById(String(id)), enabled: !!id });

  const addMut = useMutation({
    mutationFn: async (e: string) => {
      const target = await authApi.validateUser(e);
      return groupsApi.addMembers(String(id), user!.id, [{ userId: target.id, status: 'INVITED', addedBy: user!.id } as any]);
    },
    onSuccess: () => { setAddOpen(false); setEmail(''); showToast('Invited to the tent', 'success'); qc.invalidateQueries({ queryKey: ['group', id] }); },
    onError: (e: any) => showToast(errMsg(e), 'error'),
  });

  const removeMut = useMutation({
    mutationFn: (targetId: string) => groupsApi.removeMember(String(id), targetId, user!.id),
    onSuccess: () => { showToast('Sent home', 'info'); qc.invalidateQueries({ queryKey: ['group', id] }); },
    onError: (e: any) => showToast(errMsg(e), 'error'),
  });

  const members = (groupQuery.data?.members ?? []).filter((m) => m.status !== 'LEFT' && m.status !== 'REMOVED');

  return (
    <SafeContainer>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} style={{ padding: 6 }} testID="members-back"><ChevronLeft size={24} color={theme.text} /></Pressable>
        <Text style={styles.title}>Tentmates</Text>
        <Pressable onPress={() => setAddOpen(true)} style={styles.addBtn} testID="add-member-btn"><PlusStakeIcon size={16} color="#fff" /></Pressable>
      </View>
      {groupQuery.isLoading ? (
        <View style={{ padding: 16 }}><SkeletonCard /></View>
      ) : (
        <FlatList
          contentContainerStyle={{ padding: 16 }}
          data={members}
          keyExtractor={(m) => m.userId}
          renderItem={({ item }) => {
            const youAdmin = members.find((m) => m.userId === user?.id)?.admin;
            const isSelf = item.userId === user?.id;
            return (
              <View style={styles.row} testID={`member-${item.userId}`}>
                <Avatar name={item.nickname ?? item.userId.slice(0, 6)} size={40} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.name}>{item.nickname ?? (isSelf ? user?.name : item.userId.slice(0, 8))} {isSelf ? <Text style={styles.youTag}>(you)</Text> : null}</Text>
                  <Text style={styles.meta}>{item.owner ? 'Owner' : item.admin ? 'Admin' : 'Tentmate'} · {item.status}</Text>
                </View>
                {youAdmin && !isSelf && !item.owner ? (
                  <Pressable onPress={() => removeMut.mutate(item.userId)} testID={`remove-${item.userId}`} style={styles.removeBtn}>
                    <XIcon size={14} color={colors.negative} />
                  </Pressable>
                ) : null}
              </View>
            );
          }}
        />
      )}

      <BottomSheet visible={addOpen} onClose={() => setAddOpen(false)} title="Invite to the tent" height={320}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, padding: 20 }}>
          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput testID="invite-email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="name@email.com" placeholderTextColor={colors.gray500} style={styles.input} />
          <Pressable testID="invite-submit" onPress={() => addMut.mutate(email)} disabled={!email || addMut.isPending} style={[styles.primaryBtn, (!email || addMut.isPending) && { opacity: 0.6 }]}>
            <Text style={styles.primaryText}>{addMut.isPending ? 'Inviting…' : 'Invite'}</Text>
          </Pressable>
        </KeyboardAvoidingView>
      </BottomSheet>
    </SafeContainer>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6 },
  title: { flex: 1, color: theme.text, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  addBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary600, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: colors.surfaceDark2, borderRadius: radii.md, marginBottom: 8, borderWidth: 1, borderColor: colors.gray800 },
  name: { color: theme.text, fontSize: 14, fontWeight: '700' },
  youTag: { color: theme.textMuted, fontWeight: '400', fontSize: 12 },
  meta: { color: theme.textMuted, fontSize: 11, marginTop: 2 },
  removeBtn: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: colors.negative, alignItems: 'center', justifyContent: 'center' },
  fieldLabel: { color: theme.textMuted, fontSize: 12, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 },
  input: { backgroundColor: colors.surfaceDark3, color: theme.text, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radii.md, fontSize: 15, borderWidth: 1, borderColor: colors.gray800 },
  primaryBtn: { marginTop: 14, backgroundColor: colors.primary600, paddingVertical: 14, borderRadius: radii.md, alignItems: 'center' },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
