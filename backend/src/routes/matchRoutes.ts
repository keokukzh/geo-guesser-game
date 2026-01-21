import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { matchService } from '../services/MatchService';
import { getSupabase } from '../config/supabase';

const router = Router();
const supabase = getSupabase();

/**
 * POST /matches/create
 * Create a new match (start matchmaking)
 */
router.post(
  '/create',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { opponentId } = req.body;

    if (!opponentId) {
      throw new AppError('Opponent ID is required', 400);
    }

    if (opponentId === req.userId) {
      throw new AppError('Cannot play against yourself', 400);
    }

    // Check if opponent exists
    const { data: opponent } = await supabase
      .from('users')
      .select('id, username')
      .eq('id', opponentId)
      .single();

    if (!opponent) {
      throw new AppError('Opponent not found', 404);
    }

    // Create match
    const match = await matchService.createMatch(req.userId!, opponentId);

    res.status(201).json({
      success: true,
      data: match,
    });
  })
);

/**
 * POST /matches/:id/start
 * Start a match (generate rounds with locations)
 */
router.post(
  '/:id/start',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const id = req.params.id as string;

    // Verify user is part of match
    const { data: match } = await supabase
      .from('matches')
      .select('*')
      .eq('id', id)
      .single();

    if (!match) {
      throw new AppError('Match not found', 404);
    }

    if (match.player1_id !== req.userId && match.player2_id !== req.userId) {
      throw new AppError('Not authorized for this match', 403);
    }

    if (match.status !== 'pending') {
      throw new AppError('Match already started or completed', 400);
    }

    // Start match with rounds
    const rounds = await matchService.startMatch(id);

    res.json({
      success: true,
      data: {
        matchId: id,
        rounds: rounds.map((r) => ({
          roundNumber: r.round_number,
          locationId: r.location_id,
        })),
      },
    });
  })
);

/**
 * GET /matches/:id
 * Get match details
 */
router.get(
  '/:id',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const id = req.params.id as string;

    const match = await matchService.getMatch(id);

    // Only show location details if user is part of match
    if (match.player1_id !== req.userId && match.player2_id !== req.userId) {
      throw new AppError('Not authorized to view this match', 403);
    }

    res.json({
      success: true,
      data: match,
    });
  })
);

/**
 * POST /matches/:id/guess
 * Submit a guess for a round
 */
router.post(
  '/:id/guess',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const id = req.params.id as string;
    const { roundNumber, lat, lng } = req.body;

    if (typeof roundNumber !== 'number' || typeof lat !== 'number' || typeof lng !== 'number') {
      throw new AppError('Round number, lat, and lng are required', 400);
    }

    // Verify user is part of match
    const { data: match } = await supabase
      .from('matches')
      .select('*')
      .eq('id', id)
      .single();

    if (!match) {
      throw new AppError('Match not found', 404);
    }

    if (match.player1_id !== req.userId && match.player2_id !== req.userId) {
      throw new AppError('Not authorized for this match', 403);
    }

    if (match.status !== 'active') {
      throw new AppError('Match is not active', 400);
    }

    // Submit guess
    const result = await matchService.submitGuess(id, roundNumber, req.userId!, lat, lng);

    res.json({
      success: true,
      data: {
        distance: Math.round(result.distance * 100) / 100, // Round to 2 decimals
        score: result.score,
        actualLocation: result.actualLocation,
      },
    });
  })
);

/**
 * POST /matches/:id/complete
 * Complete a match and determine winner
 */
router.post(
  '/:id/complete',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const id = req.params.id as string;

    const result = await matchService.completeMatch(id);

    res.json({
      success: true,
      data: result,
    });
  })
);

/**
 * GET /matches/history
 * Get user's match history
 */
router.get(
  '/user/history',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);

    const { data: matches, error } = await supabase
      .from('matches')
      .select(`
        *,
        player1:users!player1_id(id, username, elo_rating),
        player2:users!player2_id(id, username, elo_rating)
      `)
      .or(`player1_id.eq.${req.userId},player2_id.eq.${req.userId}`)
      .eq('status', 'completed')
      .order('ended_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new AppError(`Failed to fetch match history: ${error.message}`, 500);
    }

    res.json({
      success: true,
      data: matches || [],
    });
  })
);

export default router;
