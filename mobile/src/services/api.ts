import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../utils/config';
import { ApiResponse, User, Location, Match, LeaderboardEntry } from '../types';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired - clear storage
      AsyncStorage.removeItem('token');
      AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTH API
// ============================================

export async function register(
  username: string,
  email: string,
  password: string,
  country?: string
): Promise<{ user: User; token: string }> {
  const response = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/register', {
    username,
    email,
    password,
    country,
  });
  return response.data.data;
}

export async function login(
  email: string,
  password: string
): Promise<{ user: User; token: string }> {
  const response = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/login', {
    email,
    password,
  });
  return response.data.data;
}

export async function getMe(): Promise<User> {
  const response = await api.get<ApiResponse<User>>('/auth/me');
  return response.data.data;
}

export async function updateProfile(updates: {
  username?: string;
  country?: string;
  avatar_url?: string;
}): Promise<User> {
  const response = await api.patch<ApiResponse<User>>('/auth/me', updates);
  return response.data.data;
}

// ============================================
// LOCATIONS API
// ============================================

export async function getRandomLocation(difficulty?: number): Promise<Location> {
  const params = difficulty ? { difficulty } : {};
  const response = await api.get<ApiResponse<Location>>('/locations/random', { params });
  return response.data.data;
}

export async function getLocation(id: string): Promise<Location> {
  const response = await api.get<ApiResponse<Location>>(`/locations/${id}`);
  return response.data.data;
}

// ============================================
// MATCHES API
// ============================================

export async function createMatch(opponentId: string): Promise<Match> {
  const response = await api.post<ApiResponse<Match>>('/matches/create', { opponentId });
  return response.data.data;
}

export async function startMatch(matchId: string): Promise<{ matchId: string; rounds: Array<{ roundNumber: number; locationId: string }> }> {
  const response = await api.post<ApiResponse<{ matchId: string; rounds: Array<{ roundNumber: number; locationId: string }> }>>(`/matches/${matchId}/start`);
  return response.data.data;
}

export async function getMatch(matchId: string): Promise<Match> {
  const response = await api.get<ApiResponse<Match>>(`/matches/${matchId}`);
  return response.data.data;
}

export async function submitGuess(
  matchId: string,
  roundNumber: number,
  lat: number,
  lng: number
): Promise<{ distance: number; score: number; actualLocation: { lat: number; lng: number } }> {
  const response = await api.post<ApiResponse<{
    distance: number;
    score: number;
    actualLocation: { lat: number; lng: number };
  }>>(`/matches/${matchId}/guess`, { roundNumber, lat, lng });
  return response.data.data;
}

export async function completeMatch(matchId: string): Promise<{
  winnerId: string;
  player1FinalScore: number;
  player2FinalScore: number;
}> {
  const response = await api.post<ApiResponse<{
    winnerId: string;
    player1FinalScore: number;
    player2FinalScore: number;
  }>>(`/matches/${matchId}/complete`);
  return response.data.data;
}

export async function getMatchHistory(limit = 20): Promise<Match[]> {
  const response = await api.get<ApiResponse<Match[]>>('/matches/user/history', {
    params: { limit },
  });
  return response.data.data;
}

// ============================================
// LEADERBOARD API
// ============================================

export async function getLeaderboard(limit = 100): Promise<LeaderboardEntry[]> {
  const response = await api.get<ApiResponse<LeaderboardEntry[]>>('/leaderboard', {
    params: { limit },
  });
  return response.data.data;
}

export async function getUserStats(userId: string): Promise<{
  user: User;
  recentMatches: Match[];
}> {
  const response = await api.get<ApiResponse<{
    user: User;
    recentMatches: Match[];
  }>>(`/leaderboard/user/${userId}`);
  return response.data.data;
}

export async function getMyRanking(): Promise<{
  user: User;
  nearbyPlayers: LeaderboardEntry[];
}> {
  const response = await api.get<ApiResponse<{
    user: User;
    nearbyPlayers: LeaderboardEntry[];
  }>>('/leaderboard/me');
  return response.data.data;
}

export default api;
