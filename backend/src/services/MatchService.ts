import { getSupabase } from '../config/supabase';
import { GoogleMapsService } from './GoogleMapsService';
import { config } from '../config';
import { randomUUID } from 'crypto';

// Types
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
}

export interface Location {
  id: string;
  latitude: number;
  longitude: number;
  country?: string;
  difficulty: number;
  streetview_url?: string;
  hints?: string[];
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
}

export interface MatchRound {
  id: string;
  match_id: string;
  location_id: string;
  round_number: number;
  player1_guess_lat?: number;
  player1_guess_lng?: number;
  player2_guess_lat?: number;
  player2_guess_lng?: number;
  player1_distance?: number;
  player2_distance?: number;
  player1_score?: number;
  player2_score?: number;
}

export interface GuessResult {
  distance: number;
  score: number;
  actualLocation: { lat: number; lng: number };
}

/**
 * Core game logic service
 * Handles scoring, ELO calculations, and match management
 */
export class MatchService {
  private supabase = getSupabase();

  /**
   * Calculate score based on distance (GeoGuessr-inspired formula)
   * Max 5000 points for exact guess, decreasing with distance
   */
  static calculateScore(distanceKm: number): number {
    const { maxScore, maxDistance } = config.scoring;
    
    if (distanceKm === 0) return maxScore; // Perfect guess
    if (distanceKm >= maxDistance) return 0; // Too far
    
    // Non-linear scoring - closer guesses get more points
    const scorePercentage = Math.max(0, 1 - distanceKm / maxDistance);
    const score = Math.round(Math.pow(scorePercentage, 1.5) * maxScore);
    
    return Math.max(0, score);
  }

  /**
   * Calculate new ELO ratings after a match
   * Uses standard ELO formula with configurable K-factor
   */
  static calculateEloChange(
    winnerRating: number,
    loserRating: number
  ): { winnerNew: number; loserNew: number } {
    const K = config.game.eloKFactor;
    
    // Expected scores
    const expectedWinner = 1 / (1 + Math.pow(10, (loserRating - winnerRating) / 400));
    const expectedLoser = 1 / (1 + Math.pow(10, (winnerRating - loserRating) / 400));
    
    // New ratings
    const winnerNew = Math.round(winnerRating + K * (1 - expectedWinner));
    const loserNew = Math.round(loserRating + K * (0 - expectedLoser));
    
    return { winnerNew, loserNew };
  }

  /**
   * Create a new match between two players
   */
  async createMatch(player1Id: string, player2Id: string): Promise<Match> {
    const matchId = randomUUID();
    
    const { data, error } = await this.supabase
      .from('matches')
      .insert({
        id: matchId,
        player1_id: player1Id,
        player2_id: player2Id,
        status: 'pending',
        player1_score: 0,
        player2_score: 0,
      })
      .select()
      .single();

    if (error) throw new Error(`Failed to create match: ${error.message}`);
    
    return data as Match;
  }

  /**
   * Start a match and create rounds with random locations
   */
  async startMatch(matchId: string): Promise<MatchRound[]> {
    // Get random locations for all rounds
    const locations = await this.getRandomLocationsForMatch();
    
    // Create rounds
    const rounds: MatchRound[] = [];
    for (let i = 0; i < config.game.maxRoundsPerMatch; i++) {
      const { data, error } = await this.supabase
        .from('match_rounds')
        .insert({
          id: randomUUID(),
          match_id: matchId,
          location_id: locations[i].id,
          round_number: i + 1,
        })
        .select()
        .single();

      if (error) throw new Error(`Failed to create round: ${error.message}`);
      rounds.push(data as MatchRound);
    }

    // Update match status
    await this.supabase
      .from('matches')
      .update({ status: 'active', started_at: new Date().toISOString() })
      .eq('id', matchId);

    return rounds;
  }

  /**
   * Submit a guess for a round
   */
  async submitGuess(
    matchId: string,
    roundNumber: number,
    playerId: string,
    guessLat: number,
    guessLng: number
  ): Promise<GuessResult> {
    // Get the round and location
    const { data: round, error: roundError } = await this.supabase
      .from('match_rounds')
      .select('*, locations(*)')
      .eq('match_id', matchId)
      .eq('round_number', roundNumber)
      .single();

    if (roundError || !round) {
      throw new Error('Round not found');
    }

    // Calculate distance using Haversine formula
    const location = round.locations;
    const distance = GoogleMapsService.calculateDistance(
      guessLat,
      guessLng,
      location.latitude,
      location.longitude
    );

    // Calculate score
    const score = MatchService.calculateScore(distance);

    // Determine which player submitted
    const { data: match } = await this.supabase
      .from('matches')
      .select('player1_id, player2_id')
      .eq('id', matchId)
      .single();

    const isPlayer1 = match?.player1_id === playerId;

    // Update round with guess
    const updateData = isPlayer1
      ? {
          player1_guess_lat: guessLat,
          player1_guess_lng: guessLng,
          player1_distance: distance,
          player1_score: score,
        }
      : {
          player2_guess_lat: guessLat,
          player2_guess_lng: guessLng,
          player2_distance: distance,
          player2_score: score,
        };

    await this.supabase
      .from('match_rounds')
      .update(updateData)
      .eq('id', round.id);

    // Update match total score
    const scoreField = isPlayer1 ? 'player1_score' : 'player2_score';
    await this.supabase.rpc('increment_score', {
      match_id: matchId,
      score_field: scoreField,
      amount: score,
    });

    return {
      distance,
      score,
      actualLocation: { lat: location.latitude, lng: location.longitude },
    };
  }

  /**
   * Complete a match and update ELO ratings
   */
  async completeMatch(matchId: string): Promise<{
    winnerId: string;
    player1FinalScore: number;
    player2FinalScore: number;
  }> {
    const { data: match, error } = await this.supabase
      .from('matches')
      .select('*, player1:users!player1_id(*), player2:users!player2_id(*)')
      .eq('id', matchId)
      .single();

    if (error || !match) throw new Error('Match not found');

    const winnerId = match.player1_score > match.player2_score
      ? match.player1_id
      : match.player2_id;
    const isDraw = match.player1_score === match.player2_score;

    // Update match
    await this.supabase
      .from('matches')
      .update({
        status: 'completed',
        winner_id: isDraw ? null : winnerId,
        ended_at: new Date().toISOString(),
      })
      .eq('id', matchId);

    // Update ELO ratings if not a draw
    if (!isDraw) {
      const winnerRating = winnerId === match.player1_id
        ? match.player1.elo_rating
        : match.player2.elo_rating;
      const loserRating = winnerId === match.player1_id
        ? match.player2.elo_rating
        : match.player1.elo_rating;

      const { winnerNew, loserNew } = MatchService.calculateEloChange(winnerRating, loserRating);

      // Update winner
      await this.supabase
        .from('users')
        .update({
          elo_rating: winnerNew,
          total_games: match.player1.total_games + 1,
          wins: match.player1.wins + 1,
        })
        .eq('id', winnerId);

      // Update loser
      const loserId = winnerId === match.player1_id ? match.player2_id : match.player1_id;
      await this.supabase
        .from('users')
        .update({
          elo_rating: loserNew,
          total_games: match.player2.total_games + 1,
        })
        .eq('id', loserId);
    }

    return {
      winnerId,
      player1FinalScore: match.player1_score,
      player2FinalScore: match.player2_score,
    };
  }

  /**
   * Get random locations from database for a match
   */
  private async getRandomLocationsForMatch(): Promise<Location[]> {
    const { data, error } = await this.supabase
      .from('locations')
      .select('*')
      .order('random()')
      .limit(config.game.maxRoundsPerMatch);

    if (error || !data || data.length < config.game.maxRoundsPerMatch) {
      throw new Error('Not enough locations in database');
    }

    return data as Location[];
  }

  /**
   * Get match details with rounds
   */
  async getMatch(matchId: string): Promise<Match & { rounds: MatchRound[] }> {
    const { data, error } = await this.supabase
      .from('matches')
      .select('*, match_rounds(*)')
      .eq('id', matchId)
      .single();

    if (error || !data) throw new Error('Match not found');

    return {
      ...data,
      rounds: data.match_rounds || [],
    } as Match & { rounds: MatchRound[] };
  }

  /**
   * Get leaderboard (top players by ELO)
   */
  async getLeaderboard(limit: number = 100): Promise<User[]> {
    const { data, error } = await this.supabase
      .from('users')
      .select('id, username, elo_rating, total_games, wins, country, avatar_url')
      .order('elo_rating', { ascending: false })
      .limit(limit);

    if (error) throw new Error(`Failed to fetch leaderboard: ${error.message}`);

    return (data || []) as User[];
  }

  /**
   * Get user stats and match history
   */
  async getUserStats(userId: string): Promise<{
    user: User;
    recentMatches: Match[];
    winRate: number;
    rank: number;
  }> {
    // Get user
    const { data: user, error: userError } = await this.supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (userError || !user) throw new Error('User not found');

    // Get recent matches
    const { data: matches } = await this.supabase
      .from('matches')
      .select('*')
      .or(`player1_id.eq.${userId},player2_id.eq.${userId}`)
      .eq('status', 'completed')
      .order('ended_at', { ascending: false })
      .limit(10);

    // Calculate rank
    const { count } = await this.supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .gt('elo_rating', user.elo_rating);

    const rank = (count || 0) + 1;
    const winRate = user.total_games > 0
      ? Math.round((user.wins / user.total_games) * 100)
      : 0;

    return {
      user: user as User,
      recentMatches: (matches || []) as Match[],
      winRate,
      rank,
    };
  }
}

export const matchService = new MatchService();
export default matchService;
