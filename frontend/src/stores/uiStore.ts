import { create } from 'zustand';

export type ThemeMode = 'dark' | 'light' | 'system';

interface UIState {
  themeMode: ThemeMode;
  currency: string;
  isOffline: boolean;
  toast: { id: number; text: string; kind: 'success' | 'error' | 'info' } | null;
  setThemeMode: (m: ThemeMode) => void;
  setCurrency: (c: string) => void;
  setOffline: (o: boolean) => void;
  showToast: (text: string, kind?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
}

let toastId = 0;
export const useUIStore = create<UIState>((set) => ({
  themeMode: 'dark',
  currency: '₹',
  isOffline: false,
  toast: null,
  setThemeMode: (m) => set({ themeMode: m }),
  setCurrency: (c) => set({ currency: c }),
  setOffline: (o) => set({ isOffline: o }),
  showToast: (text, kind = 'info') => {
    const id = ++toastId;
    set({ toast: { id, text, kind } });
    setTimeout(() => {
      set((s) => (s.toast?.id === id ? { toast: null } : s));
    }, 2500);
  },
  clearToast: () => set({ toast: null }),
}));
