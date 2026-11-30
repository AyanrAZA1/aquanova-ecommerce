import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type ThemeMode = 'system' | 'light' | 'dark';

type SettingsState = {
  themeMode: ThemeMode;
  onboardingDone: boolean;
  recentSearches: string[];
  setThemeMode: (mode: ThemeMode) => void;
  finishOnboarding: () => void;
  addRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      themeMode: 'system',
      onboardingDone: false,
      recentSearches: [],
      setThemeMode: (themeMode) => set({ themeMode }),
      finishOnboarding: () => set({ onboardingDone: true }),
      addRecentSearch: (q) =>
        set((s) => ({ recentSearches: [q, ...s.recentSearches.filter((x) => x !== q)].slice(0, 6) })),
      clearRecentSearches: () => set({ recentSearches: [] }),
    }),
    { name: 'aquanova-settings', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
