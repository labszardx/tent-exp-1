import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../src/api/auth';
import { useUIStore } from '../../src/stores/uiStore';
import { theme, colors, radii, spacing } from '../../src/theme/tokens';
import { ChevronLeft, TentIcon } from '../../src/components/shared/icons';
import { errMsg } from '../../src/api/client';

export default function ForgotPassword() {
  const router = useRouter();
  const showToast = useUIStore((s) => s.showToast);
  const [email, setEmail] = useState('');

  const m = useMutation({
    mutationFn: async (e: string) => {
      // First validate the user exists (spec-mandated flow)
      await authApi.validateUser(e);
      await authApi.tempPassword(e);
    },
    onSuccess: () => {
      showToast('Temporary password sent', 'success');
      router.replace('/(auth)/login');
    },
    onError: (e: any) => showToast(errMsg(e), 'error'),
  });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <View style={styles.wrap}>
        <Pressable onPress={() => router.back()} style={styles.back} testID="forgot-back">
          <ChevronLeft color={theme.textMuted} /><Text style={styles.backText}>Back</Text>
        </Pressable>
        <View style={{ alignItems: 'center', marginBottom: spacing[6] }}>
          <TentIcon size={40} color={colors.primary400} />
          <Text style={styles.h1}>Lost your key?</Text>
          <Text style={styles.sub}>We'll send a temporary password to your email.</Text>
        </View>
        <TextInput
          testID="forgot-email"
          placeholder="you@camp.com"
          placeholderTextColor={colors.gray500}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
        />
        <Pressable
          testID="forgot-submit"
          onPress={() => email && m.mutate(email)}
          disabled={!email || m.isPending}
          style={[styles.primaryBtn, (m.isPending || !email) && { opacity: 0.7 }]}
        >
          {m.isPending ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Send temporary password</Text>}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: theme.bg },
  wrap: { flex: 1, padding: spacing[5], paddingTop: 60 },
  back: { flexDirection: 'row', alignItems: 'center', marginBottom: 30 },
  backText: { color: theme.textMuted, fontSize: 14, marginLeft: 4 },
  h1: { color: theme.text, fontSize: 24, fontWeight: '800', marginTop: 12 },
  sub: { color: theme.textMuted, fontSize: 13, marginTop: 6, textAlign: 'center', maxWidth: 300 },
  input: { backgroundColor: colors.surfaceDark3, color: theme.text, paddingHorizontal: 14, paddingVertical: 14, borderRadius: radii.md, fontSize: 15, borderWidth: 1, borderColor: colors.gray800 },
  primaryBtn: { marginTop: spacing[5], backgroundColor: colors.primary600, paddingVertical: 14, borderRadius: radii.md, alignItems: 'center' },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
