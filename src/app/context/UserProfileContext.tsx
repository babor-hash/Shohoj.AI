// src/app/context/UserProfileContext.tsx
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { UserProfile, UserPreferences, getUserProfile, saveUserProfile, updateUserPreferences, getUsageStats, UsageStats } from '../lib/firestore';
import { useAuth } from './AuthContext';

interface UserProfileContextType {
  userProfile: UserProfile | null;
  preferences: UserPreferences;
  usageStats: UsageStats; // Add this line

  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  updatePreferences: (preferences: Partial<UserPreferences>) => Promise<void>;
  refreshUsageStats: () => Promise<void>; // Add refresh function

  loading: boolean;
}

const UserProfileContext = createContext<UserProfileContextType>({} as UserProfileContextType);

export function useUserProfile() {
  return useContext(UserProfileContext);
}

interface UserProfileProviderProps {
  children: ReactNode;
}

// Default preferences
const defaultPreferences: UserPreferences = {
  defaultModel: 'OpenAI GPT-4o-mini',
  responseLength: 'medium',
  theme: 'auto',
  language: 'en',
};



// Default usage stats
const defaultUsageStats = {
  totalRequests: 0,
  totalTokens: 0,
  tokensThisMonth: 0,
  lastRequestDate: '',
  monthlyResetDate: new Date().toISOString().split('T')[0],
  usageByModel: {}
};

export function UserProfileProvider({ children }: UserProfileProviderProps) {
  const { currentUser } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences);
  const [usageStats, setUsageStats] = useState<UsageStats>(defaultUsageStats); // Add usage stats state
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      loadUserProfile();
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  // Theme application effect (keep this unchanged)
  useEffect(() => {
    const applyTheme = () => {
      if (preferences.theme === 'dark') {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else if (preferences.theme === 'light') {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      } else if (preferences.theme === 'auto') {
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        if (systemTheme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', 'auto');
      }
    };

    applyTheme();

    if (preferences.theme === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => applyTheme();
      mediaQuery.addEventListener('change', handleChange);
      
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [preferences.theme]);

  const loadUserProfile = async () => {
    if (!currentUser) return;
    
    try {
      const profile = await getUserProfile(currentUser.uid);
      if (profile) {
        setUserProfile(profile);
        setPreferences(profile.preferences || defaultPreferences);
        setUsageStats(profile.usageStats || defaultUsageStats);
      } else {
        // Create default profile if doesn't exist
        const defaultProfile: UserProfile = {
          userId: currentUser.uid,
          displayName: currentUser.email?.split('@')[0] || 'User',
          preferences: defaultPreferences,
          usageStats: defaultUsageStats, // Add default usage stats
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await saveUserProfile(currentUser.uid, defaultProfile);
        setUserProfile(defaultProfile);
        setPreferences(defaultPreferences);
        setUsageStats(defaultUsageStats);
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshUsageStats = async () => {
    if (!currentUser) return;
    
    try {
      const stats = await getUsageStats(currentUser.uid);
      setUsageStats(stats);
    } catch (error) {
      console.error('Error refreshing usage stats:', error);
    }
  };

  const updateProfile = async (profileData: Partial<UserProfile>) => {
    if (!currentUser) throw new Error('User not authenticated');
    
    try {
      const updatedProfile = { 
        ...userProfile, 
        ...profileData,
        updatedAt: new Date().toISOString()
      } as UserProfile;
      
      await saveUserProfile(currentUser.uid, updatedProfile);
      await loadUserProfile();

    } catch (error) {
      console.error('Error updating profile:', error);
      throw new Error('Failed to update profile');
    }
  };

  const updatePreferences = async (newPreferences: Partial<UserPreferences>) => {
    if (!currentUser) throw new Error('User not authenticated');
    
    try {
      const updatedPreferences = { ...preferences, ...newPreferences };
      
      const updatedProfile = {
        ...userProfile,
        preferences: updatedPreferences,
        updatedAt: new Date().toISOString()
      } as UserProfile;
      
      await saveUserProfile(currentUser.uid, updatedProfile);
      await loadUserProfile();
      
    } catch (error) {
      console.error('Error updating preferences:', error);
      throw new Error('Failed to update preferences');
    }
  };

  const value = {
    userProfile,
    preferences,
    usageStats, // Add to context value
    updateProfile,
    updatePreferences,
    refreshUsageStats, // Add to context value
    loading,
  };

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
}
