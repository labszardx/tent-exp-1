import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useUiStore = create(
  persist(
    (set) => ({
      theme: 'dark',
      isOffline: false,
      addExpenseDrawerOpen: false,
      addExpenseDefaultGroupId: null,
      visitCount: 0,
      showInstallBanner: false,
      installPromptEvent: null,

      setTheme: (theme) => set({ theme }),
      setOffline: (v) => set({ isOffline: v }),

      openAddExpense: (groupId) => set({
        addExpenseDrawerOpen: true,
        addExpenseDefaultGroupId: groupId ?? null,
      }),
      closeAddExpense: () => set({
        addExpenseDrawerOpen: false,
        addExpenseDefaultGroupId: null,
      }),

      incrementVisit: () =>
        set((s) => ({ visitCount: s.visitCount + 1 })),

      setInstallPrompt: (event) =>
        set({ installPromptEvent: event, showInstallBanner: true }),

      dismissInstallBanner: () =>
        set({ showInstallBanner: false }),
    }),
    {
      name: 'tent-ui',
      partialize: (s) => ({ theme: s.theme, visitCount: s.visitCount }),
    }
  )
);

export default useUiStore;
