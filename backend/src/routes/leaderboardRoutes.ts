import { Router, Response } from 'express';
import { AuthRequest, optionalAuth, authMiddleware } from '../middleware/auth';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { matchService } from '../services/MatchService';

const router = Router();

/**
 * GET /leaderboard
 * Get top players ranked by ELO
 */
router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const limit = Math.min(parseInt(req.query.limit as string) || 100, 500);

    const leaderboard = await matchService.getLeaderboard(limit);

    // Add rank and win rate to each user
    const rankedLeaderboard = leaderboard.map((user, index) => ({
      rank: index + 1,
      id: user.id,
      username: user.username,
      elo_rating: user.elo_rating,
      total_games: user.total_games,
      wins: user.wins,
      win_rate: user.total_games > 0 
        ? Math.round((user.wins / user.total_games) * 100) 
        : 0,
      country: user.country,
      avatar_url: user.avatar_url,
      isCurrentUser: user.id === req.userId,
    }));

    res.json({
      success: true,
      data: rankedLeaderboard,
    });
  })
);

/**
 * GET /leaderboard/user/:id
 * Get a specific user's stats and rank
 */
router.get(
  '/user/:id',
  optionalAuth,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const id = req.params.id as string;

    const stats = await matchService.getUserStats(id);

    res.json({
      success: true,
      data: {
        user: {
          ...stats.user,
          winRate: stats.winRate,
          rank: stats.rank,
        },
        recentMatches: stats.recentMatches,
      },
    });
  })
);

/**
 * GET /leaderboard/me
 * Get current user's ranking and nearby players
 */
router.get(
  '/me',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const stats = await matchService.getUserStats(req.userId!);

    // Get players around the user's rank
    const fullLeaderboard = await matchService.getLeaderboard(500);
    
    const userIndex = fullLeaderboard.findIndex(u => u.id === req.userId);
    const start = Math.max(0, userIndex - 5);
    const end = Math.min(fullLeaderboard.length, userIndex + 6);
    
    const nearbyPlayers = fullLeaderboard.slice(start, end).map((user, idx) => ({
      rank: start + idx + 1,
      id: user.id,
      username: user.username,
      elo_rating: user.elo_rating,
      isCurrentUser: user.id === req.userId,
    }));

    res.json({
      success: true,
      data: {
        user: {
          ...stats.user,
          winRate: stats.winRate,
          rank: stats.rank,
        },
        nearbyPlayers,
      },
    });
  })
);

export default router;
