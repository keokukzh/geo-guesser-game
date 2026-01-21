import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '../utils/config';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';
import { SocketEvents } from '../types';
import { haptics } from '../utils/haptics';

interface UseMultiplayerOptions {
  onMatchReady?: () => void;
  onOpponentJoined?: (username: string) => void;
  onOpponentGuessed?: (username: string) => void;
  onOpponentDisconnected?: (username: string) => void;
  onError?: (message: string) => void;
}

export function useMultiplayer(options: UseMultiplayerOptions = {}) {
  const socketRef = useRef<Socket | null>(null);
  const { token } = useAuthStore();
  const {
    setMatch,
    setLocation,
    setGuessResult,
    setOpponentGuessed,
    completeRound,
    completeMatch,
    setError,
  } = useGameStore();

  // Initialize socket connection
  useEffect(() => {
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    // Connection events
    socket.on('connect', () => {
      console.log('🔌 Connected to game server');
    });

    socket.on('disconnect', (reason) => {
      console.log('🔌 Disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.error('Connection error:', error.message);
      setError('Failed to connect to game server');
    });

    // Game events
    socket.on('match:joined', (data: SocketEvents['match:joined']) => {
      console.log('Joined match:', data.matchId, 'as Player', data.isPlayer1 ? '1' : '2');
    });

    socket.on('match:ready', (data: SocketEvents['match:ready']) => {
      console.log('Match ready:', data.message);
      haptics.matchStart();
      options.onMatchReady?.();
    });

    socket.on('opponent:joined', (data: SocketEvents['opponent:joined']) => {
      console.log('Opponent joined:', data.username);
      options.onOpponentJoined?.(data.username);
    });

    socket.on('round:location', (data: SocketEvents['round:location']) => {
      console.log('Round', data.roundNumber, 'started');
      setLocation(
        { id: data.locationId, lat: data.lat, lng: data.lng, difficulty: 3 },
        data.roundNumber,
        data.timeLimit
      );
    });

    socket.on('guess:result', (data: SocketEvents['guess:result']) => {
      console.log('Guess result:', data.distance, 'km,', data.score, 'pts');
      setGuessResult({
        distance: data.distance,
        score: data.score,
        actualLocation: { lat: 0, lng: 0 }, // Will be filled by round:complete
      });
    });

    socket.on('opponent:guessed', (data: SocketEvents['opponent:guessed']) => {
      console.log('Opponent guessed:', data.username);
      setOpponentGuessed();
      options.onOpponentGuessed?.(data.username);
    });

    socket.on('round:complete', (data: SocketEvents['round:complete']) => {
      console.log('Round complete:', data.roundNumber);
      haptics.roundComplete();
      completeRound({
        roundNumber: data.roundNumber,
        player1: data.player1,
        player2: data.player2,
        totalScores: data.totalScores,
        actualLocation: data.actualLocation,
      });
    });

    socket.on('match:complete', (data: SocketEvents['match:complete']) => {
      console.log('Match complete! Winner:', data.winnerId);
      // Winner check for haptics would require knowing current user ID
      // For now, simple success notification is fine as the match FINISHED
      haptics.matchWin(); 
      completeMatch(data.winnerId, data.player1FinalScore, data.player2FinalScore);
    });

    socket.on('opponent:disconnected', (data: SocketEvents['opponent:disconnected']) => {
      console.log('Opponent disconnected:', data.username);
      haptics.timerWarning();
      options.onOpponentDisconnected?.(data.username);
    });

    socket.on('error', (data: SocketEvents['error']) => {
      console.error('Socket error:', data.message);
      haptics.timerExpired();
      setError(data.message);
      options.onError?.(data.message);
    });

    // Cleanup
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  // Join a match room
  const joinMatch = useCallback((matchId: string) => {
    socketRef.current?.emit('match:join', { matchId });
  }, []);

  // Start a round
  const startRound = useCallback((matchId: string, roundNumber: number) => {
    socketRef.current?.emit('round:start', { matchId, roundNumber });
  }, []);

  // Submit a guess
  const submitGuess = useCallback((matchId: string, roundNumber: number, lat: number, lng: number) => {
    socketRef.current?.emit('guess:submit', { matchId, roundNumber, lat, lng });
  }, []);

  // Leave a match
  const leaveMatch = useCallback((matchId: string) => {
    socketRef.current?.emit('match:leave', { matchId });
  }, []);

  // Send chat message
  const sendChatMessage = useCallback((matchId: string, message: string) => {
    socketRef.current?.emit('chat:message', { matchId, message });
  }, []);

  return {
    socket: socketRef.current,
    isConnected: socketRef.current?.connected ?? false,
    joinMatch,
    startRound,
    submitGuess,
    leaveMatch,
    sendChatMessage,
  };
}

export default useMultiplayer;
