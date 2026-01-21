import { create } from 'zustand';
import { Location, Match, MatchRound, GuessResult } from '../types';
import { GAME_CONFIG } from '../utils/config';

interface GameState {
  // Match state
  currentMatch: Match | null;
  currentRound: number;
  rounds: MatchRound[];
  
  // Location state
  currentLocation: Location | null;
  
  // Player state
  isPlayer1: boolean;
  myScore: number;
  opponentScore: number;
  myGuess: { lat: number; lng: number } | null;
  hasGuessed: boolean;
  opponentHasGuessed: boolean;
  
  // Timer
  timeRemaining: number;
  isTimerRunning: boolean;
  
  // Round results
  lastResult: GuessResult | null;
  roundResults: Array<{
    roundNumber: number;
    myScore: number;
    opponentScore: number;
    myDistance: number;
    opponentDistance: number;
    actualLocation: { lat: number; lng: number };
  }>;
  
  // Match result
  matchComplete: boolean;
  winnerId: string | null;
  
  // Status
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setMatch: (match: Match, isPlayer1: boolean) => void;
  setLocation: (location: Location, roundNumber: number, timeLimit: number) => void;
  setGuess: (lat: number, lng: number) => void;
  setGuessResult: (result: GuessResult) => void;
  setOpponentGuessed: () => void;
  completeRound: (result: {
    roundNumber: number;
    player1: { distance?: number; score?: number };
    player2: { distance?: number; score?: number };
    totalScores: { player1: number; player2: number };
    actualLocation: { lat: number; lng: number };
  }) => void;
  completeMatch: (winnerId: string, player1Score: number, player2Score: number) => void;
  tickTimer: () => void;
  resetGame: () => void;
  setError: (error: string | null) => void;
}

const initialState = {
  currentMatch: null,
  currentRound: 0,
  rounds: [],
  currentLocation: null,
  isPlayer1: true,
  myScore: 0,
  opponentScore: 0,
  myGuess: null,
  hasGuessed: false,
  opponentHasGuessed: false,
  timeRemaining: GAME_CONFIG.roundTimeSeconds,
  isTimerRunning: false,
  lastResult: null,
  roundResults: [],
  matchComplete: false,
  winnerId: null,
  isLoading: false,
  error: null,
};

export const useGameStore = create<GameState>((set, get) => ({
  ...initialState,

  setMatch: (match: Match, isPlayer1: boolean) => {
    set({
      currentMatch: match,
      isPlayer1,
      myScore: 0,
      opponentScore: 0,
      currentRound: 0,
      roundResults: [],
      matchComplete: false,
      winnerId: null,
    });
  },

  setLocation: (location: Location, roundNumber: number, timeLimit: number) => {
    set({
      currentLocation: location,
      currentRound: roundNumber,
      timeRemaining: timeLimit,
      isTimerRunning: true,
      myGuess: null,
      hasGuessed: false,
      opponentHasGuessed: false,
      lastResult: null,
    });
  },

  setGuess: (lat: number, lng: number) => {
    set({
      myGuess: { lat, lng },
      hasGuessed: true,
    });
  },

  setGuessResult: (result: GuessResult) => {
    set({ lastResult: result });
  },

  setOpponentGuessed: () => {
    set({ opponentHasGuessed: true });
  },

  completeRound: (result) => {
    const { isPlayer1, roundResults } = get();
    
    const myScore = isPlayer1 ? result.player1.score || 0 : result.player2.score || 0;
    const opponentScore = isPlayer1 ? result.player2.score || 0 : result.player1.score || 0;
    const myDistance = isPlayer1 ? result.player1.distance || 0 : result.player2.distance || 0;
    const opponentDistance = isPlayer1 ? result.player2.distance || 0 : result.player1.distance || 0;

    const newRoundResult = {
      roundNumber: result.roundNumber,
      myScore,
      opponentScore,
      myDistance,
      opponentDistance,
      actualLocation: result.actualLocation,
    };

    set({
      myScore: isPlayer1 ? result.totalScores.player1 : result.totalScores.player2,
      opponentScore: isPlayer1 ? result.totalScores.player2 : result.totalScores.player1,
      roundResults: [...roundResults, newRoundResult],
      isTimerRunning: false,
    });
  },

  completeMatch: (winnerId: string, player1Score: number, player2Score: number) => {
    const { isPlayer1 } = get();
    set({
      matchComplete: true,
      winnerId,
      myScore: isPlayer1 ? player1Score : player2Score,
      opponentScore: isPlayer1 ? player2Score : player1Score,
      isTimerRunning: false,
    });
  },

  tickTimer: () => {
    const { timeRemaining, isTimerRunning } = get();
    if (isTimerRunning && timeRemaining > 0) {
      set({ timeRemaining: timeRemaining - 1 });
    } else if (timeRemaining === 0) {
      set({ isTimerRunning: false });
    }
  },

  resetGame: () => {
    set(initialState);
  },

  setError: (error: string | null) => {
    set({ error });
  },
}));

export default useGameStore;
