import { Server as SocketServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { getSupabase } from '../config/supabase';
import { matchService, MatchService } from '../services/MatchService';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  username?: string;
}

interface MatchRoom {
  matchId: string;
  player1Id: string;
  player2Id: string;
  player1Ready: boolean;
  player2Ready: boolean;
  currentRound: number;
  player1Guessed: boolean;
  player2Guessed: boolean;
  roundStartTime?: number;
}

// Active match rooms
const matchRooms = new Map<string, MatchRoom>();

// User socket mapping
const userSockets = new Map<string, string>();

/**
 * Initialize WebSocket handlers for real-time multiplayer
 */
export function initializeSocketHandlers(io: SocketServer): void {
  const supabase = getSupabase();

  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, config.jwt.secret) as { userId: string };
      
      const { data: user } = await supabase
        .from('users')
        .select('id, username')
        .eq('id', decoded.userId)
        .single();

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user.id;
      socket.username = user.username;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`🔌 User connected: ${socket.username} (${socket.userId})`);
    
    // Store socket mapping
    userSockets.set(socket.userId!, socket.id);

    /**
     * Join a match room
     */
    socket.on('match:join', async (data: { matchId: string }) => {
      const { matchId } = data;

      try {
        // Get match details
        const { data: match } = await supabase
          .from('matches')
          .select('*')
          .eq('id', matchId)
          .single();

        if (!match) {
          socket.emit('error', { message: 'Match not found' });
          return;
        }

        // Verify user is part of match
        if (match.player1_id !== socket.userId && match.player2_id !== socket.userId) {
          socket.emit('error', { message: 'Not authorized for this match' });
          return;
        }

        // Join room
        socket.join(`match:${matchId}`);

        // Create or update match room
        if (!matchRooms.has(matchId)) {
          matchRooms.set(matchId, {
            matchId,
            player1Id: match.player1_id,
            player2Id: match.player2_id,
            player1Ready: false,
            player2Ready: false,
            currentRound: 1,
            player1Guessed: false,
            player2Guessed: false,
          });
        }

        const room = matchRooms.get(matchId)!;

        // Mark player as ready
        if (socket.userId === room.player1Id) {
          room.player1Ready = true;
        } else {
          room.player2Ready = true;
        }

        socket.emit('match:joined', {
          matchId,
          isPlayer1: socket.userId === room.player1Id,
        });

        // Notify opponent
        socket.to(`match:${matchId}`).emit('opponent:joined', {
          username: socket.username,
        });

        // If both ready, start match
        if (room.player1Ready && room.player2Ready) {
          io.to(`match:${matchId}`).emit('match:ready', {
            message: 'Both players ready!',
          });
        }
      } catch (error) {
        console.error('Error joining match:', error);
        socket.emit('error', { message: 'Failed to join match' });
      }
    });

    /**
     * Start a match round
     */
    socket.on('round:start', async (data: { matchId: string; roundNumber: number }) => {
      const { matchId, roundNumber } = data;
      const room = matchRooms.get(matchId);

      if (!room) {
        socket.emit('error', { message: 'Match room not found' });
        return;
      }

      try {
        // Get round location
        const { data: round } = await supabase
          .from('match_rounds')
          .select('*, locations(*)')
          .eq('match_id', matchId)
          .eq('round_number', roundNumber)
          .single();

        if (!round || !round.locations) {
          socket.emit('error', { message: 'Round not found' });
          return;
        }

        // Reset room state for new round
        room.currentRound = roundNumber;
        room.player1Guessed = false;
        room.player2Guessed = false;
        room.roundStartTime = Date.now();

        // Send location to both players
        io.to(`match:${matchId}`).emit('round:location', {
          roundNumber,
          locationId: round.location_id,
          lat: round.locations.latitude,
          lng: round.locations.longitude,
          timeLimit: config.game.roundTimeSeconds,
        });

        // Start round timer
        setTimeout(() => {
          const currentRoom = matchRooms.get(matchId);
          if (currentRoom && currentRoom.currentRound === roundNumber) {
            io.to(`match:${matchId}`).emit('round:timeout', { roundNumber });
          }
        }, config.game.roundTimeSeconds * 1000);

      } catch (error) {
        console.error('Error starting round:', error);
        socket.emit('error', { message: 'Failed to start round' });
      }
    });

    /**
     * Submit a guess
     */
    socket.on('guess:submit', async (data: { matchId: string; roundNumber: number; lat: number; lng: number }) => {
      const { matchId, roundNumber, lat, lng } = data;
      const room = matchRooms.get(matchId);

      if (!room) {
        socket.emit('error', { message: 'Match room not found' });
        return;
      }

      try {
        // Submit guess via service
        const result = await matchService.submitGuess(matchId, roundNumber, socket.userId!, lat, lng);

        // Mark player as guessed
        if (socket.userId === room.player1Id) {
          room.player1Guessed = true;
        } else {
          room.player2Guessed = true;
        }

        // Notify player of their result
        socket.emit('guess:result', {
          distance: Math.round(result.distance * 100) / 100,
          score: result.score,
        });

        // Notify opponent that player guessed
        socket.to(`match:${matchId}`).emit('opponent:guessed', {
          username: socket.username,
        });

        // If both players guessed, complete round
        if (room.player1Guessed && room.player2Guessed) {
          // Get updated round data
          const { data: round } = await supabase
            .from('match_rounds')
            .select('*')
            .eq('match_id', matchId)
            .eq('round_number', roundNumber)
            .single();

          // Get updated match scores
          const { data: match } = await supabase
            .from('matches')
            .select('player1_score, player2_score')
            .eq('id', matchId)
            .single();

          io.to(`match:${matchId}`).emit('round:complete', {
            roundNumber,
            actualLocation: result.actualLocation,
            player1: {
              guess: round ? { lat: round.player1_guess_lat, lng: round.player1_guess_lng } : null,
              distance: round?.player1_distance,
              score: round?.player1_score,
            },
            player2: {
              guess: round ? { lat: round.player2_guess_lat, lng: round.player2_guess_lng } : null,
              distance: round?.player2_distance,
              score: round?.player2_score,
            },
            totalScores: {
              player1: match?.player1_score || 0,
              player2: match?.player2_score || 0,
            },
          });

          // Check if match is complete
          if (roundNumber >= config.game.maxRoundsPerMatch) {
            const matchResult = await matchService.completeMatch(matchId);
            
            io.to(`match:${matchId}`).emit('match:complete', {
              winnerId: matchResult.winnerId,
              player1FinalScore: matchResult.player1FinalScore,
              player2FinalScore: matchResult.player2FinalScore,
            });

            // Cleanup
            matchRooms.delete(matchId);
          }
        }
      } catch (error) {
        console.error('Error submitting guess:', error);
        socket.emit('error', { message: 'Failed to submit guess' });
      }
    });

    /**
     * Leave a match
     */
    socket.on('match:leave', (data: { matchId: string }) => {
      const { matchId } = data;
      
      socket.leave(`match:${matchId}`);
      socket.to(`match:${matchId}`).emit('opponent:left', {
        username: socket.username,
      });

      // Could implement forfeit logic here
    });

    /**
     * Handle disconnect
     */
    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.username}`);
      userSockets.delete(socket.userId!);

      // Notify any active matches
      matchRooms.forEach((room, matchId) => {
        if (room.player1Id === socket.userId || room.player2Id === socket.userId) {
          io.to(`match:${matchId}`).emit('opponent:disconnected', {
            username: socket.username,
          });
        }
      });
    });

    /**
     * Chat message in match
     */
    socket.on('chat:message', (data: { matchId: string; message: string }) => {
      const { matchId, message } = data;
      
      if (message.length > 500) return; // Limit message length
      
      socket.to(`match:${matchId}`).emit('chat:message', {
        userId: socket.userId,
        username: socket.username,
        message,
        timestamp: new Date().toISOString(),
      });
    });
  });
}

export default initializeSocketHandlers;
