import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from '../api/types';

// SecureStore on native, AsyncStorage on web (SecureStore not supported on web)
const storage = Platform.OS === 'web'
  ? createJSONStorage(() => AsyncStorage)
  : createJSONStorage(() => ({
      getItem: (k: string) => SecureStore.getItemAsync(k),
      setItem: (k: string, v: string) => SecureStore.setItemAsync(k, v),
      removeItem: (k: string) => SecureStore.deleteItemAsync(k),
    }));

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

// TODO: once backend issues JWT, store token here and wire to axios Authorization header.
