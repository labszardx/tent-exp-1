import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from '../api/types';

// On native we prefer SecureStore; on web we must NOT import expo-secure-store
// (its web shim uses `import.meta` which crashes Metro's CJS bundle).
// Lazy native require avoids that entirely for web.
const nativeStorage = () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const SecureStore = require('expo-secure-store');
  return {
    getItem: (k: string) => SecureStore.getItemAsync(k),
    setItem: (k: string, v: string) => SecureStore.setItemAsync(k, v),
    removeItem: (k: string) => SecureStore.deleteItemAsync(k),
  };
};

const storage =
  Platform.OS === 'web'
    ? createJSONStorage(() => AsyncStorage)
    : createJSONStorage(() => nativeStorage());

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  hydrated: boolean;
  setUser: (u: User) => void;
  logout: () => void;
  _setHydrated: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      hydrated: false,
      setUser: (u) => set({ user: u, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
      _setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: '@tent/auth',
      storage,
      onRehydrateStorage: () => (state) => {
        state?._setHydrated();
      },
    }
  )
);

// Safety net — if hydration listener somehow doesn't fire, unblock the UI after 2s.
setTimeout(() => {
  if (!useAuthStore.getState().hydrated) useAuthStore.getState()._setHydrated();
}, 2000);

// TODO: once backend issues JWT, store token here and wire to axios Authorization header.
