// App configuration and constants

export const API_URL = __DEV__ 
  ? 'http://localhost:5000/api' 
  : 'https://your-production-api.com/api';

export const SOCKET_URL = __DEV__
  ? 'http://localhost:5000'
  : 'https://your-production-api.com';

export const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

export const GAME_CONFIG = {
  maxRounds: 5,
  roundTimeSeconds: 120,
  maxScore: 5000,
  maxDistance: 20000,
};

export const COLORS = {
  // Primary
  primary: '#6366F1',
  primaryDark: '#4F46E5',
  primaryLight: '#818CF8',
  
  // Accent
  accent: '#10B981',
  accentDark: '#059669',
  
  // Background
  background: '#0F172A',
  backgroundCard: '#1E293B',
  backgroundLight: '#334155',
  
  // Text
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  
  // Status
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  
  // Misc
  border: '#475569',
  overlay: 'rgba(0, 0, 0, 0.7)',
  white: '#FFFFFF',
  black: '#000000',
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

/**
 * Calculate score based on distance (same as backend)
 */
export function calculateScore(distanceKm: number): number {
  const { maxScore, maxDistance } = GAME_CONFIG;
  
  if (distanceKm === 0) return maxScore;
  if (distanceKm >= maxDistance) return 0;
  
  const scorePercentage = Math.max(0, 1 - distanceKm / maxDistance);
  return Math.round(Math.pow(scorePercentage, 1.5) * maxScore);
}

/**
 * Format distance for display
 */
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  if (km < 100) {
    return `${km.toFixed(1)} km`;
  }
  return `${Math.round(km).toLocaleString()} km`;
}

/**
 * Format time remaining
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Get rank color based on position
 */
export function getRankColor(rank: number): string {
  if (rank === 1) return '#FFD700'; // Gold
  if (rank === 2) return '#C0C0C0'; // Silver
  if (rank === 3) return '#CD7F32'; // Bronze
  return COLORS.textSecondary;
}
