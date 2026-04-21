import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Switch, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { SafeContainer } from '../../src/components/layout/SafeContainer';
import { useAuthStore } from '../../src/stores/authStore';
import { useUIStore } from '../../src/stores/uiStore';
import { authApi } from '../../src/api/auth';
import { errMsg } from '../../src/api/client';
import { theme, colors, radii, spacing } from '../../src/theme/tokens';
import { Avatar } from '../../src/components/shared/Avatar';
import { BottomSheet } from '../../src/components/shared/BottomSheet';
import { ChevronRight, TentIcon } from '../../src/components/shared/icons';

export default function Settings() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const showToast = useUIStore((s) => s.showToast);
  const currency = useUIStore((s) => s.currency);
  const setCurrency = useUIStore((s) => s.setCurrency);
  const router = useRouter();
  const qc = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [name, setName] = useState(user?.name ?? '');
  const [notif, setNotif] = useState(false);

  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');

  const updateUser = useMutation({
    mutationFn: () => authApi.updateUser({ id: user!.id, name }),
    onSuccess: (u) => {
      useAuthStore.getState().setUser(u);
      setEditOpen(false);
      showToast('Profile updated', 'success');
    },
    onError: (e: any) => showToast(errMsg(e), 'error'),
  });

  const updatePw = useMutation({
    mutationFn: () => authApi.updatePassword({ email: user!.email, oldPassword: oldPw, newPassword: newPw }),
    onSuccess: () => { setPasswordOpen(false); setOldPw(''); setNewPw(''); showToast('Password changed', 'success'); },
    onError: (e: any) => showToast(errMsg(e), 'error'),
  });

  const doLogout = () => {
    logout();
    qc.clear();
    router.replace('/(auth)/login');
  };

  return (
    <SafeContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 4 }}>
          <Text style={styles.title}>Pack</Text>
          <Text style={styles.sub}>Your campsite settings</Text>
        </View>

        <View style={styles.profileCard}>
          <Avatar name={user?.name} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
          </View>
          <Pressable testID="edit-profile" onPress={() => { setName(user?.name ?? ''); setEditOpen(true); }} style={styles.editBtn}>
            <Text style={styles.editText}>Edit</Text>
          </Pressable>
        </View>

        <Section title="Account">
          <Row testID="row-password" label="Change password" onPress={() => setPasswordOpen(true)} />
          <Row testID="row-currency" label="Default currency" value={currency} onPress={() => setCurrency(currency === '₹' ? '$' : currency === '$' ? '€' : '₹')} />
        </Section>

        <Section title="Preferences">
          <Row testID="row-theme" label="Theme" value="Dark" />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Notifications</Text>
            <Switch testID="notif-toggle" value={notif} onValueChange={setNotif} trackColor={{ true: colors.primary600, false: colors.gray700 }} thumbColor="#fff" />
          </View>
        </Section>

        <Section title="Data">
          <Row testID="row-import" label="Import from Splitwise (CSV)" onPress={() => showToast('Import coming soon', 'info')} />
          <Row testID="row-export" label="Pack your bags (export)" onPress={() => showToast('Export coming soon', 'info')} />
        </Section>

        <Section title="Danger">
          <Row testID="row-delete" label="Strike camp (delete account)" danger onPress={() => Alert.alert('Strike camp?', 'This will permanently delete your account.', [{ text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: () => showToast('Not yet supported', 'error') }])} />
          <Row testID="row-logout" label="Head home (log out)" danger onPress={doLogout} />
        </Section>

        <View style={styles.footer}>
          <TentIcon size={24} color={colors.gray700} />
          <Text style={styles.footerText}>Tent · v1.0</Text>
        </View>
      </ScrollView>

      <BottomSheet visible={editOpen} onClose={() => setEditOpen(false)} title="Edit profile" height={340}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, padding: 20 }}>
          <Text style={styles.fieldLabel}>Name</Text>
          <TextInput testID="edit-name" value={name} onChangeText={setName} style={styles.input} />
          <Pressable testID="save-profile" onPress={() => updateUser.mutate()} disabled={updateUser.isPending || !name.trim()} style={[styles.primaryBtn, (!name.trim() || updateUser.isPending) && { opacity: 0.6 }]}>
            <Text style={styles.primaryText}>{updateUser.isPending ? 'Saving…' : 'Save'}</Text>
          </Pressable>
        </KeyboardAvoidingView>
      </BottomSheet>

      <BottomSheet visible={passwordOpen} onClose={() => setPasswordOpen(false)} title="Change password" height={420}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, padding: 20 }}>
          <Text style={styles.fieldLabel}>Current password</Text>
          <TextInput testID="old-pw" value={oldPw} onChangeText={setOldPw} secureTextEntry style={styles.input} />
          <View style={{ height: 12 }} />
          <Text style={styles.fieldLabel}>New password</Text>
          <TextInput testID="new-pw" value={newPw} onChangeText={setNewPw} secureTextEntry style={styles.input} />
          <Pressable testID="save-pw" onPress={() => updatePw.mutate()} disabled={updatePw.isPending || newPw.length < 8} style={[styles.primaryBtn, (updatePw.isPending || newPw.length < 8) && { opacity: 0.6 }]}>
            <Text style={styles.primaryText}>{updatePw.isPending ? 'Saving…' : 'Update password'}</Text>
          </Pressable>
        </KeyboardAvoidingView>
      </BottomSheet>
    </SafeContainer>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: spacing[5] }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}
function Row({ label, value, onPress, danger, testID }: { label: string; value?: string; onPress?: () => void; danger?: boolean; testID?: string }) {
  return (
    <Pressable onPress={onPress} testID={testID} style={styles.row}>
      <Text style={[styles.rowLabel, danger && { color: colors.negative }]}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {value ? <Text style={styles.rowValue}>{value}</Text> : null}
        {onPress ? <ChevronRight /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { color: theme.text, fontSize: 26, fontWeight: '800' },
  sub: { color: theme.textMuted, fontSize: 13, marginTop: 4 },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, marginTop: 16, marginHorizontal: 16, borderRadius: radii.lg, backgroundColor: colors.surfaceDark2, borderWidth: 1, borderColor: colors.gray800 },
  name: { color: theme.text, fontSize: 17, fontWeight: '700' },
  email: { color: theme.textMuted, fontSize: 13, marginTop: 2 },
  editBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.gray700 },
  editText: { color: theme.text, fontWeight: '600', fontSize: 13 },
  sectionTitle: { color: theme.textMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginLeft: 20, marginBottom: 6 },
  sectionBody: { marginHorizontal: 16, backgroundColor: colors.surfaceDark2, borderRadius: radii.md, borderWidth: 1, borderColor: colors.gray800, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.gray800 },
  rowLabel: { color: theme.text, fontSize: 14, fontWeight: '500' },
  rowValue: { color: theme.textMuted, fontSize: 13 },
  footer: { alignItems: 'center', gap: 8, marginTop: 40 },
  footerText: { color: colors.gray600, fontSize: 11 },
  fieldLabel: { color: theme.textMuted, fontSize: 12, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 },
  input: { backgroundColor: colors.surfaceDark3, color: theme.text, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radii.md, fontSize: 15, borderWidth: 1, borderColor: colors.gray800 },
  primaryBtn: { marginTop: 16, backgroundColor: colors.primary600, paddingVertical: 14, borderRadius: radii.md, alignItems: 'center' },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
