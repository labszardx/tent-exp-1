import React from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../src/api/auth';
import { useAuthStore } from '../../src/stores/authStore';
import { useUIStore } from '../../src/stores/uiStore';
import { theme, colors, radii, spacing } from '../../src/theme/tokens';
import { TentIcon } from '../../src/components/shared/icons';
import { errMsg } from '../../src/api/client';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
});
type FormData = z.infer<typeof schema>;

export default function Login() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const showToast = useUIStore((s) => s.showToast);
  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const mutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (user) => {
      setUser(user);
      showToast('Welcome to the tent', 'success');
      router.replace('/(tabs)');
    },
    onError: (e: any) => {
      showToast(errMsg(e), 'error');
    },
  });

  const onSubmit = (data: FormData) => mutation.mutate(data);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.logo}>
          <TentIcon size={56} color={colors.primary400} />
          <Text style={styles.brand}>Tent</Text>
          <Text style={styles.tagline}>Split costs. Keep friendships.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Email</Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                testID="login-email"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                placeholder="you@camp.com"
                placeholderTextColor={colors.gray500}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                style={[styles.input, errors.email ? styles.inputErr : null]}
              />
            )}
          />
          {errors.email ? <Text style={styles.err}>{errors.email.message}</Text> : null}

          <View style={{ height: 14 }} />
          <Text style={styles.fieldLabel}>Password</Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                testID="login-password"
                secureTextEntry
                placeholder="•••••••••"
                placeholderTextColor={colors.gray500}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                style={[styles.input, errors.password ? styles.inputErr : null]}
              />
            )}
          />
          {errors.password ? <Text style={styles.err}>{errors.password.message}</Text> : null}

          <Pressable
            onPress={handleSubmit(onSubmit)}
            disabled={mutation.isPending}
            testID="login-submit"
            style={({ pressed }) => [styles.primaryBtn, (pressed || mutation.isPending) && { opacity: 0.8 }]}
          >
            {mutation.isPending ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Enter the tent</Text>}
          </Pressable>

          <Pressable testID="google-signin-stub" style={styles.googleBtn} onPress={() => showToast('Google sign-in coming soon', 'info')}>
            <Text style={styles.googleText}>Continue with Google</Text>
          </Pressable>

          <View style={styles.linksRow}>
            <Link href="/(auth)/forgot-password" asChild>
              <Pressable testID="forgot-link"><Text style={styles.link}>Forgot password?</Text></Pressable>
            </Link>
            <Link href="/(auth)/register" asChild>
              <Pressable testID="register-link"><Text style={styles.link}>Create account</Text></Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: theme.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing[5] },
  logo: { alignItems: 'center', marginBottom: spacing[8] },
  brand: { color: theme.text, fontSize: 36, fontWeight: '800', marginTop: 10, letterSpacing: 0.5 },
  tagline: { color: theme.textMuted, fontSize: 14, marginTop: 4 },
  card: { backgroundColor: colors.surfaceDark2, borderRadius: radii.lg, padding: spacing[5], borderWidth: 1, borderColor: colors.gray800 },
  fieldLabel: { color: theme.textMuted, fontSize: 12, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 },
  input: { backgroundColor: colors.surfaceDark3, color: theme.text, paddingHorizontal: 14, paddingVertical: 14, borderRadius: radii.md, fontSize: 15, borderWidth: 1, borderColor: colors.gray800 },
  inputErr: { borderColor: colors.negative },
  err: { color: colors.negative, fontSize: 12, marginTop: 4 },
  primaryBtn: { marginTop: spacing[5], backgroundColor: colors.primary600, paddingVertical: 14, borderRadius: radii.md, alignItems: 'center' },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  googleBtn: { marginTop: 10, paddingVertical: 13, borderRadius: radii.md, alignItems: 'center', borderWidth: 1, borderColor: colors.gray700 },
  googleText: { color: theme.text, fontWeight: '600', fontSize: 14 },
  linksRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing[5] },
  link: { color: colors.primary400, fontSize: 13, fontWeight: '600' },
});
