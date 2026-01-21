import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { getSupabase } from '../config/supabase';
import { AuthRequest, authMiddleware, generateToken } from '../middleware/auth';
import { asyncHandler, AppError } from '../middleware/errorHandler';

const router = Router();
const supabase = getSupabase();

/**
 * POST /auth/register
 * Create a new user account
 */
router.post(
  '/register',
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { username, email, password, country } = req.body;

    // Validation
    if (!username || !email || !password) {
      throw new AppError('Username, email, and password are required', 400);
    }

    if (username.length < 3 || username.length > 50) {
      throw new AppError('Username must be between 3 and 50 characters', 400);
    }

    if (password.length < 6) {
      throw new AppError('Password must be at least 6 characters', 400);
    }

    // Check if user exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .or(`email.eq.${email},username.eq.${username}`)
      .single();

    if (existingUser) {
      throw new AppError('Username or email already exists', 409);
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const userId = randomUUID();
    const { data: user, error } = await supabase
      .from('users')
      .insert({
        id: userId,
        username,
        email: email.toLowerCase(),
        password_hash: passwordHash,
        country,
        elo_rating: 1200,
        total_games: 0,
        wins: 0,
      })
      .select('id, username, email, elo_rating, total_games, wins, country, created_at')
      .single();

    if (error) {
      throw new AppError(`Failed to create user: ${error.message}`, 500);
    }

    // Generate token
    const token = generateToken(userId);

    res.status(201).json({
      success: true,
      data: {
        user,
        token,
      },
    });
  })
);

/**
 * POST /auth/login
 * Authenticate user and return JWT
 */
router.post(
  '/login',
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    // Find user
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase())
      .single();

    if (error || !user) {
      throw new AppError('Invalid email or password', 401);
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      throw new AppError('Invalid email or password', 401);
    }

    // Generate token
    const token = generateToken(user.id);

    // Remove password from response
    const { password_hash, ...userWithoutPassword } = user;

    res.json({
      success: true,
      data: {
        user: userWithoutPassword,
        token,
      },
    });
  })
);

/**
 * GET /auth/me
 * Get current authenticated user
 */
router.get(
  '/me',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, email, elo_rating, total_games, wins, country, avatar_url, created_at')
      .eq('id', req.userId)
      .single();

    if (error || !user) {
      throw new AppError('User not found', 404);
    }

    // Calculate win rate
    const winRate = user.total_games > 0
      ? Math.round((user.wins / user.total_games) * 100)
      : 0;

    res.json({
      success: true,
      data: {
        ...user,
        winRate,
      },
    });
  })
);

/**
 * PATCH /auth/me
 * Update current user profile
 */
router.patch(
  '/me',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { username, country, avatar_url } = req.body;

    const updates: Record<string, unknown> = {};
    if (username) updates.username = username;
    if (country) updates.country = country;
    if (avatar_url) updates.avatar_url = avatar_url;

    if (Object.keys(updates).length === 0) {
      throw new AppError('No valid fields to update', 400);
    }

    const { data: user, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', req.userId)
      .select('id, username, email, elo_rating, total_games, wins, country, avatar_url, created_at')
      .single();

    if (error) {
      throw new AppError(`Failed to update user: ${error.message}`, 500);
    }

    res.json({
      success: true,
      data: user,
    });
  })
);

export default router;
