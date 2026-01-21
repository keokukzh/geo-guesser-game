import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { getSupabase } from '../config/supabase';

export interface AuthRequest extends Request {
  userId?: string;
  user?: {
    id: string;
    username: string;
    email: string;
    elo_rating: number;
  };
}

/**
 * JWT Authentication Middleware
 * Verifies token and attaches user to request
 */
export async function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer '

    // Verify token
    const decoded = jwt.verify(token, config.jwt.secret) as { userId: string };

    if (!decoded.userId) {
      res.status(401).json({ error: 'Invalid token' });
      return;
    }

    // Get user from database
    const supabase = getSupabase();
    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, email, elo_rating')
      .eq('id', decoded.userId)
      .single();

    if (error || !user) {
      res.status(401).json({ error: 'User not found' });
      return;
    }

    req.userId = user.id;
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({ error: 'Token expired' });
      return;
    }
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ error: 'Invalid token' });
      return;
    }
    res.status(500).json({ error: 'Authentication failed' });
  }
}

/**
 * Optional auth - attaches user if token present, but doesn't require it
 */
export async function optionalAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }

  try {
    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, config.jwt.secret) as { userId: string };

    const supabase = getSupabase();
    const { data: user } = await supabase
      .from('users')
      .select('id, username, email, elo_rating')
      .eq('id', decoded.userId)
      .single();

    if (user) {
      req.userId = user.id;
      req.user = user;
    }
  } catch {
    // Ignore auth errors for optional auth
  }

  next();
}

/**
 * Generate JWT token for a user
 */
export function generateToken(userId: string): string {
  const options = {
    expiresIn: config.jwt.expiresIn,
  };
  return jwt.sign({ userId }, config.jwt.secret, options as jwt.SignOptions);
}

export default authMiddleware;
