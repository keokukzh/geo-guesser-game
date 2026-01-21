import request from 'supertest';
import express from 'express';
import authRoutes from '../routes/authRoutes';
import { errorHandler } from '../middleware/errorHandler';

// Mock getSupabase
jest.mock('../config/supabase', () => {
  const mockSingle = jest.fn(() => Promise.resolve({ data: null, error: null }));
  const mockOr = jest.fn(() => ({ single: mockSingle }));
  const mockSelect = jest.fn(() => ({ or: mockOr, single: mockSingle }));
  const mockInsert = jest.fn(() => ({
    select: jest.fn(() => ({
      single: jest.fn(() => Promise.resolve({ data: { id: '123', username: 'testuser' }, error: null })),
    })),
  }));

  return {
    getSupabase: jest.fn(() => ({
      from: jest.fn((table) => {
        if (table === 'users') {
          return {
            select: mockSelect,
            insert: mockInsert,
          };
        }
        return {};
      }),
    })),
  };
});

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use(errorHandler);

describe('Auth API Integration Tests', () => {
  describe('POST /api/auth/register', () => {
    it('should return 400 if required fields are missing', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ username: 'testuser' });
      
      expect(response.status).toBe(400);
      expect(response.body.error).toContain('required');
    });

    it('should register a new user successfully', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'password123',
        });
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toBeDefined();
      expect(response.body.data.token).toBeDefined();
    });
  });
});
