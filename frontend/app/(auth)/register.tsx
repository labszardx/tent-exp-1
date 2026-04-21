import React from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../src/api/auth';
import { useUIStore } from '../../src/stores/uiStore';
import { theme, colors, radii, spacing } from '../../src/theme/tokens';
import { TentIcon, ChevronLeft } from '../../src/components/shared/icons';
import { errMsg } from '../../src/api/client';

const schema = z.object({
  name: z.string().min(2, 'Tell us your name'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'At least 8 characters'),
});
type FormData = z.infer<typeof schema>;

function strength(pw: string) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

export default function Register() {
  const router = useRouter();
  const showToast = useUIStore((s) => s.showToast);
  const { control, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '' },
  });
  const pw = watch('password');
  const s = strength(pw);

  const mutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (_, vars) => {
      showToast('Tent pitched — verify your email', 'success');
      router.replace({ pathname: '/(auth)/verify-otp', params: { email: vars.email } });
    },
    onError: (e: any) => showToast(errMsg(e), 'error'),
  });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} style={styles.back} testID="register-back">
          <ChevronLeft color={theme.textMuted} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <View style={styles.logo}>
          <TentIcon size={44} color={colors.primary400} />
          <Text style={styles.h1}>Pitch your first tent</Text>
          <Text style={styles.sub}>A camp starts with a name.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Name</Text>
          <Controller control={control} name="name" render={({ field: { value, onChange, onBlur } }) => (
            <TextInput testID="reg-name" placeholder="Jordan" placeholderTextColor={colors.gray500} value={value} onChangeText={onChange} onBlur={onBlur} style={[styles.input, errors.name ? styles.inputErr : null]} />
          )} />
          {errors.name ? <Text style={styles.err}>{errors.name.message}</Text> : null}

          <View style={{ height: 14 }} />
          <Text style={styles.fieldLabel}>Email</Text>
          <Controller control={control} name="email" render={({ field: { value, onChange, onBlur } }) => (
            <TextInput testID="reg-email" autoCapitalize="none" keyboardType="email-address" placeholder="you@camp.com" placeholderTextColor={colors.gray500} value={value} onChangeText={onChange} onBlur={onBlur} style={[styles.input, errors.email ? styles.inputErr : null]} />
          )} />
          {errors.email ? <Text style={styles.err}>{errors.email.message}</Text> : null}

          <View style={{ height: 14 }} />
          <Text style={styles.fieldLabel}>Password</Text>
          <Controller control={control} name="password" render={({ field: { value, onChange, onBlur } }) => (
            <TextInput testID="reg-password" secureTextEntry placeholder="•••••••••" placeholderTextColor={colors.gray500} value={value} onChangeText={onChange} onBlur={onBlur} style={[styles.input, errors.password ? styles.inputErr : null]} />
          )} />
          {errors.password ? <Text style={styles.err}>{errors.password.message}</Text> : null}

          <View style={styles.strengthRow}>
            {[0,1,2,3].map((i) => (
              <View key={i} style={[styles.strengthBar, { backgroundColor: i < s ? (s >= 3 ? colors.positive : s === 2 ? colors.warning : colors.negative) : colors.gray800 }]} />
            ))}
          </View>

          <Pressable onPress={handleSubmit((d) => mutation.mutate(d))} disabled={mutation.isPending} testID="register-submit" style={({ pressed }) => [styles.primaryBtn, (pressed || mutation.isPending) && { opacity: 0.8 }]}>
            {mutation.isPending ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Create account</Text>}
          </Pressable>

          <View style={{ marginTop: spacing[5], alignItems: 'center' }}>
            <Link href="/(auth)/login" asChild>
              <Pressable testID="to-login-link"><Text style={styles.link}>Already have an account? Enter the tent</Text></Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: theme.bg },
  scroll: { flexGrow: 1, padding: spacing[5], paddingTop: 60 },
  back: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backText: { color: theme.textMuted, fontSize: 14, marginLeft: 4 },
  logo: { alignItems: 'center', marginBottom: spacing[6] },
  h1: { color: theme.text, fontSize: 26, fontWeight: '800', marginTop: 10 },
  sub: { color: theme.textMuted, fontSize: 13, marginTop: 4 },
  card: { backgroundColor: colors.surfaceDark2, borderRadius: radii.lg, padding: spacing[5], borderWidth: 1, borderColor: colors.gray800 },
  fieldLabel: { color: theme.textMuted, fontSize: 12, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 },
  input: { backgroundColor: colors.surfaceDark3, color: theme.text, paddingHorizontal: 14, paddingVertical: 14, borderRadius: radii.md, fontSize: 15, borderWidth: 1, borderColor: colors.gray800 },
  inputErr: { borderColor: colors.negative },
  err: { color: colors.negative, fontSize: 12, marginTop: 4 },
  primaryBtn: { marginTop: spacing[5], backgroundColor: colors.primary600, paddingVertical: 14, borderRadius: radii.md, alignItems: 'center' },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  link: { color: colors.primary400, fontSize: 13, fontWeight: '600' },
  strengthRow: { flexDirection: 'row', gap: 4, marginTop: 8 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
});
