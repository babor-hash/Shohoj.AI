// src/app/lib/firestore.ts
import { getFirestore, doc, setDoc, getDoc, updateDoc, deleteField, increment } from 'firebase/firestore';
import { app } from './firebase';

export const db = getFirestore(app);



// API Keys structure
export interface UserAPIKeys {
  userId: string;
  openai?: string;
  anthropic?: string;
  google?: string;
  deepseek?: string;
  huggingface?: string;
  updatedAt: Date;
}

// User Profile and Preferences Interfaces
export interface UserPreferences {
  defaultModel: string;
  responseLength: 'short' | 'medium' | 'long';
  theme: 'light' | 'dark' | 'auto';
  language: string;
}

// Usage Statistics Interface
export interface UsageStats {
  totalRequests: number;
  totalTokens: number;
  tokensThisMonth: number;
  lastRequestDate: string;
  monthlyResetDate: string;
  usageByModel: {
    [model: string]: {
      requests: number;
      tokens: number;
    };
  };
}

export interface UserProfile {
  userId: string;
  displayName?: string;
  avatarUrl?: string;
  preferences: UserPreferences;
  usageStats: UsageStats; // Added usage stats
  createdAt: string;
  updatedAt: string;
}

// Initialize default usage stats
export const getDefaultUsageStats = (): UsageStats => ({
  totalRequests: 0,
  totalTokens: 0,
  tokensThisMonth: 0,
  lastRequestDate: '',
  monthlyResetDate: new Date().toISOString().split('T')[0], // Today's date
  usageByModel: {}
});

// Save or update API keys
export const saveAPIKeys = async (userId: string, keys: Partial<UserAPIKeys>): Promise<void> => {
  const userDocRef = doc(db, 'apiKeys', userId);
  
  await setDoc(userDocRef, {
    ...keys,
    userId: userId,
    updatedAt: new Date().toISOString(),
  }, { merge: true });
};

// Get API keys for a user
export const getAPIKeys = async (userId: string): Promise<UserAPIKeys | null> => {
  const userDocRef = doc(db, 'apiKeys', userId);
  const docSnap = await getDoc(userDocRef);
  
  if (docSnap.exists()) {
    return docSnap.data() as UserAPIKeys;
  }
  return null;
};

// Delete specific API key
export const deleteAPIKey = async (userId: string, keyName: keyof UserAPIKeys): Promise<void> => {
  const userDocRef = doc(db, 'apiKeys', userId);
  const docSnap = await getDoc(userDocRef);
  
  if (docSnap.exists()) {
    await updateDoc(userDocRef, {
      [keyName]: deleteField(),
      updatedAt: new Date().toISOString(),
    });
  }
};

// User Profile Functions

// Save or update user profile
export const saveUserProfile = async (userId: string, profile: Partial<UserProfile>): Promise<void> => {
  const userDocRef = doc(db, 'userProfiles', userId);
  
  const cleanProfile = Object.fromEntries(
    Object.entries(profile).filter(([_, value]) => value !== undefined)
  );
  
  await setDoc(userDocRef, {
    ...cleanProfile,
    updatedAt: new Date().toISOString(),
  }, { merge: true });
};

// Get user profile
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  const userDocRef = doc(db, 'userProfiles', userId);
  const docSnap = await getDoc(userDocRef);
  
  if (docSnap.exists()) {
    return docSnap.data() as UserProfile;
  }
  return null;
};

// Update user preferences
export const updateUserPreferences = async (userId: string, preferences: Partial<UserPreferences>): Promise<void> => {
  const userDocRef = doc(db, 'userProfiles', userId);
  await setDoc(userDocRef, {
    preferences: {
      ...preferences,
    },
    updatedAt: new Date().toISOString(),
  }, { merge: true });
};

// USAGE TRACKING FUNCTIONS

// Record usage for a specific request
export const recordUsage = async (
  userId: string, 
  model: string, 
  tokenCount: number
): Promise<void> => {
  const userDocRef = doc(db, 'userProfiles', userId);
  const now = new Date().toISOString();
  const today = now.split('T')[0];
  
  // Check if we need to reset monthly usage
  const userProfile = await getUserProfile(userId);

  // If profile doesn't exist, we cannot update it.
  if (!userProfile) {
    console.warn(`Cannot record usage: User profile for ${userId} does not exist.`);
    return;
  }

  const currentStats = userProfile.usageStats || getDefaultUsageStats();
  
  let updates: any = {
    'usageStats.totalRequests': increment(1),
    'usageStats.totalTokens': increment(tokenCount),
    'usageStats.lastRequestDate': now,
    [`usageStats.usageByModel.${model}.requests`]: increment(1),
    [`usageStats.usageByModel.${model}.tokens`]: increment(tokenCount),
    'updatedAt': now
  };
  
  // Reset monthly usage if it's a new month
  if (currentStats.monthlyResetDate !== today) {
    updates['usageStats.tokensThisMonth'] = tokenCount;
    updates['usageStats.monthlyResetDate'] = today;
  } else {
    updates['usageStats.tokensThisMonth'] = increment(tokenCount);
  }
  
  // Initialize model usage if it doesn't exist
  if (!currentStats.usageByModel || !currentStats.usageByModel[model]) {
    updates[`usageStats.usageByModel.${model}`] = {
      requests: 1,
      tokens: tokenCount
    };
  }
  
  await updateDoc(userDocRef, updates);
};

// Get usage statistics
export const getUsageStats = async (userId: string): Promise<UsageStats> => {
  const userProfile = await getUserProfile(userId);
  return userProfile?.usageStats || getDefaultUsageStats();
};

// Reset monthly usage (for testing or admin purposes)
export const resetMonthlyUsage = async (userId: string): Promise<void> => {
  const userDocRef = doc(db, 'userProfiles', userId);
  const today = new Date().toISOString().split('T')[0];
  
  await updateDoc(userDocRef, {
    'usageStats.tokensThisMonth': 0,
    'usageStats.monthlyResetDate': today,
    'updatedAt': new Date().toISOString()
  });


  
};