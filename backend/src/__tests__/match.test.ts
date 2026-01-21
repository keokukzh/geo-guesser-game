import request from 'supertest';
import express from 'express';
import matchRoutes from '../routes/matchRoutes';
import { errorHandler } from '../middleware/errorHandler';

// Mock matchService
jest.mock('../services/MatchService', () => ({
  matchService: {
    createMatch: jest.fn(() => Promise.resolve({ id: 'match_456', status: 'pending' })),
    getMatch: jest.fn(() => Promise.resolve({ 
      id: 'match_123', 
      player1_id: 'user_1', 
      player2_id: 'user_2', 
      status: 'pending' 
    })),
  }
}));

// Mock getSupabase
jest.mock('../config/supabase', () => {
  return {
    getSupabase: jest.fn(() => ({
      from: jest.fn((table) => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => {
              if (table === 'users') {
                return Promise.resolve({ data: { id: 'user_2', username: 'opponent' }, error: null });
              }
              if (table === 'matches') {
                return Promise.resolve({ 
                  data: { id: 'match_123', player1_id: 'user_1', player2_id: 'user_2', status: 'pending' }, 
                  error: null 
                });
              }
              return Promise.resolve({ data: null, error: null });
            }),
          })),
        })),
      })),
    })),
  };
});

// Mock Auth Middleware
jest.mock('../middleware/auth', () => ({
  authMiddleware: (req: any, res: any, next: any) => {
    req.userId = 'user_1';
    next();
  },
  generateToken: () => 'fake-token'
}));

const app = express();
app.use(express.json());
app.use('/api/matches', matchRoutes);
app.use(errorHandler);

describe('Match API Integration Tests', () => {
  describe('GET /api/matches/:id', () => {
    it('should return match details', async () => {
      const response = await request(app)
        .get('/api/matches/match_123');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe('match_123');
    });
  });

  describe('POST /api/matches/create', () => {
    it('should create a new match', async () => {
      const response = await request(app)
        .post('/api/matches/create')
        .send({ opponentId: 'user_2' });
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe('match_456');
    });
  });
});
