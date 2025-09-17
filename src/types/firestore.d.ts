// src/types/firestore.d.ts
declare module "@/lib/firestore" {
  import { Firestore } from "firebase/firestore";
  
  export const db: Firestore;
  
  // Add usage stats interface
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

  // Add usage functions
  export function recordUsage(userId: string, model: string, tokenCount: number): Promise<void>;
  export function getUsageStats(userId: string): Promise<UsageStats>;
  export function resetMonthlyUsage(userId: string): Promise<void>;
}