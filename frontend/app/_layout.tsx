import React, { useEffect } from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { QueryClient, QueryClientProvider, focusManager } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import NetInfo from '@react-native-community/netinfo';
import { useAuthStore } from '../src/stores/authStore';
import { useUIStore } from '../src/stores/uiStore';
import { Toast } from '../src/components/shared/Toast';
import { OfflineBanner } from '../src/components/shared/OfflineBanner';
import { theme } from '../src/theme/tokens';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function useNetInfo() {
  const setOffline = useUIStore((s) => s.setOffline);
  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setOffline(!(state.isConnected && state.isInternetReachable !== false));
      focusManager.setFocused(!!state.isConnected);
    });
    return () => unsub();
  }, [setOffline]);
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const hydrated = useAuthStore((s) => s.hydrated);
  const authed = useAuthStore((s) => s.isAuthenticated);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    const inAuth = segments[0] === '(auth)';
    if (!authed && !inAuth) {
      router.replace('/(auth)/login');
    } else if (authed && inAuth) {
      router.replace('/(tabs)');
    }
  }, [hydrated, authed, segments, router]);

  return <>{children}</>;
}

export default function RootLayout() {
  useNetInfo();
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="light" />
          <AuthGate>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg } }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="tent/[id]/index" />
              <Stack.Screen name="tent/[id]/members" />
              <Stack.Screen name="tent/[id]/settle" />
              <Stack.Screen name="tent/[id]/insights" />
              <Stack.Screen name="expense/[id]" />
            </Stack>
          </AuthGate>
          <View style={styles.overlayTop} pointerEvents="box-none">
            <OfflineBanner />
            <Toast />
          </View>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.bg },
  overlayTop: { ...StyleSheet.absoluteFillObject, ...(Platform.OS === 'web' ? { pointerEvents: 'box-none' as any } : {}) },
});
