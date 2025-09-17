// src/app/hooks/useTheme.ts
'use client';

import { useUserProfile } from '../context/UserProfileContext';

export function useTheme() {
  const { preferences, updatePreferences } = useUserProfile();

  const toggleTheme = () => {
    const newTheme = preferences.theme === 'dark' ? 'light' : 'dark';
    updatePreferences({ theme: newTheme });
  };

  const setTheme = (theme: 'light' | 'dark' | 'auto') => {
    updatePreferences({ theme });
  };

  // Determine if dark mode is currently active
  const isDarkMode = () => {
    if (preferences.theme === 'auto') {
      return typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false;
    }
    return preferences.theme === 'dark';
  };

  return {
    isDarkMode: isDarkMode(),
    currentTheme: preferences.theme,
    toggleTheme,
    setTheme,
  };
}