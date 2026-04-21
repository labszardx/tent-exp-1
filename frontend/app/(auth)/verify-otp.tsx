import React, { useRef, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../src/api/auth';
import { useAuthStore } from '../../src/stores/authStore';
import { useUIStore } from '../../src/stores/uiStore';
import { theme, colors, radii, spacing } from '../../src/theme/tokens';
import { TentIcon } from '../../src/components/shared/icons';
import { errMsg } from '../../src/api/client';

export default function VerifyOtp() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const setUser = useAuthStore((s) => s.setUser);
  const showToast = useUIStore((s) => s.showToast);
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const refs = useRef<(TextInput | null)[]>([]);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const verify = useMutation({
    mutationFn: authApi.verifyOtp,
    onSuccess: (user) => {
      setUser(user);
      showToast('Verified · welcome to the tent', 'success');
      router.replace('/(tabs)');
    },
    onError: (e: any) => showToast(errMsg(e), 'error'),
  });

  const resend = useMutation({
    mutationFn: authApi.resendOtp,
    onSuccess: () => { showToast('New code sent', 'info'); setCooldown(60); },
    onError: (e: any) => showToast(errMsg(e), 'error'),
  });

  const setDigit = (i: number, v: string) => {
    const ch = v.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[i] = ch;
    setDigits(next);
    if (ch && i < 5) refs.current[i + 1]?.focus();
    if (!ch && i > 0) refs.current[i - 1]?.focus();
    const joined = next.join('');
    if (joined.length === 6 && next.every(Boolean)) {
      verify.mutate({ email: String(email ?? ''), otp: joined });
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <View style={styles.wrap}>
        <TentIcon size={44} color={colors.primary400} />
        <Text style={styles.h1}>Verify the campsite</Text>
        <Text style={styles.sub}>We sent a 6-digit code to{'\n'}<Text style={{ color: theme.text }}>{String(email ?? '')}</Text></Text>

        <View style={styles.otpRow}>
          {digits.map((d, i) => (
            <TextInput
              key={i}
              ref={(r) => { refs.current[i] = r; }}
              testID={`otp-${i}`}
              value={d}
              onChangeText={(v) => setDigit(i, v)}
              keyboardType="number-pad"
              maxLength={1}
              style={styles.otpInput}
            />
          ))}
        </View>

        {verify.isPending ? <ActivityIndicator color={theme.primary} style={{ marginTop: 20 }} /> : null}

        <Pressable
          testID="resend-otp"
          onPress={() => email && resend.mutate({ email: String(email) })}
          disabled={cooldown > 0 || resend.isPending}
          style={styles.resend}
        >
          <Text style={[styles.link, cooldown > 0 && { color: theme.textMuted }]}>
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: theme.bg },
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing[5] },
  h1: { color: theme.text, fontSize: 26, fontWeight: '800', marginTop: 14 },
  sub: { color: theme.textMuted, fontSize: 14, marginTop: 8, textAlign: 'center', lineHeight: 20 },
  otpRow: { flexDirection: 'row', gap: 8, marginTop: spacing[6] },
  otpInput: { width: 44, height: 56, borderRadius: radii.md, backgroundColor: colors.surfaceDark2, color: theme.text, textAlign: 'center', fontSize: 22, fontWeight: '700', borderWidth: 1, borderColor: colors.gray800 },
  resend: { marginTop: spacing[5], padding: 10 },
  link: { color: colors.primary400, fontSize: 14, fontWeight: '600' },
});
