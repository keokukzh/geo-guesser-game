import { MatchService } from '../MatchService';
import { config } from '../../config';

describe('MatchService', () => {
  describe('calculateScore', () => {
    const { maxScore, maxDistance } = config.scoring;

    it('should return max score (5000) for a perfect guess (0km)', () => {
      expect(MatchService.calculateScore(0)).toBe(maxScore);
    });

    it('should return 0 for a guess beyond max distance', () => {
      expect(MatchService.calculateScore(maxDistance + 1)).toBe(0);
      expect(MatchService.calculateScore(maxDistance)).toBe(0);
    });

    it('should calculate non-linear score correctly', () => {
      // At half distance: (1 - 0.5)^1.5 * 5000 = (0.5^1.5) * 5000 = 0.353 * 5000 = 1768
      const halfDistance = maxDistance / 2;
      const score = MatchService.calculateScore(halfDistance);
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThan(maxScore);
      expect(score).toBe(Math.round(Math.pow(0.5, 1.5) * maxScore));
    });

    it('should give more points for closer guesses', () => {
      const veryClose = 10; // 10km
      const far = 1000;    // 1000km
      
      const scoreClose = MatchService.calculateScore(veryClose);
      const scoreFar = MatchService.calculateScore(far);
      
      expect(scoreClose).toBeGreaterThan(scoreFar);
    });
  });

  describe('calculateEloChange', () => {
    const K = config.game.eloKFactor;

    it('should increase winner rating and decrease loser rating', () => {
      const winnerRating = 1200;
      const loserRating = 1200;
      
      const { winnerNew, loserNew } = MatchService.calculateEloChange(winnerRating, loserRating);
      
      expect(winnerNew).toBeGreaterThan(winnerRating);
      expect(loserNew).toBeLessThan(loserRating);
      expect(winnerNew - winnerRating).toBe(Math.abs(loserNew - loserRating));
    });

    it('should give more points for defeating a stronger opponent', () => {
      const playerRating = 1200;
      const weakOpponent = 1000;
      const strongOpponent = 1400;
      
      const againstWeak = MatchService.calculateEloChange(playerRating, weakOpponent);
      const againstStrong = MatchService.calculateEloChange(playerRating, strongOpponent);
      
      const gainAgainstWeak = againstWeak.winnerNew - playerRating;
      const gainAgainstStrong = againstStrong.winnerNew - playerRating;
      
      expect(gainAgainstStrong).toBeGreaterThan(gainAgainstWeak);
    });

    it('should lose fewer points when losing to a stronger opponent', () => {
      const playerRating = 1200;
      const weakOpponent = 1000;
      const strongOpponent = 1400;
      
      // Calculate loss when player loses (playerRating is loser)
      // Note: calculateEloChange(winner, loser)
      const loseToWeak = MatchService.calculateEloChange(weakOpponent, playerRating);
      const loseToStrong = MatchService.calculateEloChange(strongOpponent, playerRating);
      
      const lossToWeak = playerRating - loseToWeak.loserNew;
      const lossToStrong = playerRating - loseToStrong.loserNew;
      
      expect(lossToStrong).toBeLessThan(lossToWeak);
    });
  });
});
