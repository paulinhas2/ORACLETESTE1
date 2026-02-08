
export type PlatformCategory = 'chinesa' | 'brasileira' | 'gringa';

export type PlatformStatus = 'locked' | 'scanning' | 'scanned' | 'unlocked';

export type Language = 'pt-BR' | 'en-US';

export interface Platform {
  id: string;
  name: string;
  category: PlatformCategory;
  rtp: number | null; // The Scan result (0-100)
  validityMinutes: number | null;
  lastUpdate: string; // Time string like "14:32"
  status: PlatformStatus;
  cooldownEnd: number | null; // Timestamp
  url: string; // The affiliate link
}

export interface UserSession {
  isAuthenticated: boolean;
  dbId?: string; // UUID from Supabase
  username: string;
  vipStatus: boolean;
  expiresAt?: string; // ISO String from DB
}