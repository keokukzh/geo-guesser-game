// Type definitions for GeoGuessr Mobile App

export interface User {
  id: string;
  username: string;
  email: string;
  elo_rating: number;
  total_games: number;
  wins: number;
  country?: string;
  avatar_url?: string;
  created_at: string;
  winRate?: number;
  rank?: number;
}

export interface Location {
  id: string;
  lat: number;
  lng: number;
  country?: string;
  difficulty: number;
  hints?: string[];
  panoId?: string;
}

export interface Match {
  id: string;
  player1_id: string;
  player2_id: string;
  winner_id?: string;
  status: 'pending' | 'active' | 'completed' | 'cancelled';
  player1_score: number;
  player2_score: number;
  started_at: string;
  ended_at?: string;
  player1?: User;
  player2?: User;
}

export interface MatchRound {
  id: string;
  match_id: string;
  location_id: string;
  round_number: number;
  player1_guess?: { lat: number; lng: number };
  player2_guess?: { lat: number; lng: number };
  player1_distance?: number;
  player2_distance?: number;
  player1_score?: number;
  player2_score?: number;
}

export interface GuessResult {
  distance: number;
  score: number;
  actualLocation: {
    lat: number;
    lng: number;
  };
}

export interface LeaderboardEntry {
  rank: number;
  id: string;
  username: string;
  elo_rating: number;
  total_games: number;
  wins: number;
  win_rate: number;
  country?: string;
  avatar_url?: string;
  isCurrentUser?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

// Navigation Types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Leaderboard: undefined;
  Profile: undefined;
};

export type GameStackParamList = {
  Matchmaking: undefined;
  Game: { matchId: string };
  Results: { matchId: string };
};

// WebSocket Event Types
export interface SocketEvents {
  'match:joined': { matchId: string; isPlayer1: boolean };
  'match:ready': { message: string };
  'opponent:joined': { username: string };
  'round:location': {
    roundNumber: number;
    locationId: string;
    lat: number;
    lng: number;
    timeLimit: number;
  };
  'guess:result': { distance: number; score: number };
  'opponent:guessed': { username: string };
  'round:complete': {
    roundNumber: number;
    actualLocation: { lat: number; lng: number };
    player1: {
      guess: { lat: number; lng: number } | null;
      distance?: number;
      score?: number;
    };
    player2: {
      guess: { lat: number; lng: number } | null;
      distance?: number;
      score?: number;
    };
    totalScores: { player1: number; player2: number };
  };
  'match:complete': {
    winnerId: string;
    player1FinalScore: number;
    player2FinalScore: number;
  };
  'opponent:disconnected': { username: string };
  'error': { message: string };
}
