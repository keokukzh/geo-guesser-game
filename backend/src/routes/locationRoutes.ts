import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { googleMapsService } from '../services/GoogleMapsService';
import { getSupabase } from '../config/supabase';
import { randomUUID } from 'crypto';

const router = Router();
const supabase = getSupabase();

/**
 * GET /locations/random
 * Get a random location with Street View coverage
 */
router.get(
  '/random',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const difficulty = parseInt(req.query.difficulty as string) || 0;

    // Try to get from database first
    let query = supabase.from('locations').select('*');

    if (difficulty > 0) {
      query = query.eq('difficulty', difficulty);
    }

    const { data: dbLocations } = await query.limit(100);

    if (dbLocations && dbLocations.length > 0) {
      // Pick random from database
      const randomLocation = dbLocations[Math.floor(Math.random() * dbLocations.length)];
      
      res.json({
        success: true,
        data: {
          id: randomLocation.id,
          lat: randomLocation.latitude,
          lng: randomLocation.longitude,
          difficulty: randomLocation.difficulty,
          hints: randomLocation.hints,
        },
      });
      return;
    }

    // Fall back to generating new random location
    const location = await googleMapsService.getRandomStreetViewLocation();

    if (!location) {
      throw new AppError('Could not find a location with Street View coverage', 503);
    }

    res.json({
      success: true,
      data: {
        lat: location.lat,
        lng: location.lng,
        panoId: location.panoId,
      },
    });
  })
);

/**
 * GET /locations/:id
 * Get a specific location by ID
 */
router.get(
  '/:id',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;

    const { data: location, error } = await supabase
      .from('locations')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !location) {
      throw new AppError('Location not found', 404);
    }

    res.json({
      success: true,
      data: {
        id: location.id,
        lat: location.latitude,
        lng: location.longitude,
        country: location.country,
        difficulty: location.difficulty,
        hints: location.hints,
      },
    });
  })
);

/**
 * POST /locations
 * Add a new location (for seeding or user contributions)
 */
router.post(
  '/',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { lat, lng, country, difficulty, hints } = req.body;

    if (typeof lat !== 'number' || typeof lng !== 'number') {
      throw new AppError('Latitude and longitude are required', 400);
    }

    // Verify Street View coverage
    const hasCoverage = await googleMapsService.hasStreetViewCoverage(lat, lng);
    if (!hasCoverage) {
      throw new AppError('Location does not have Street View coverage', 400);
    }

    // Get country if not provided
    let locationCountry = country;
    if (!locationCountry) {
      const geoData = await googleMapsService.reverseGeocode(lat, lng);
      locationCountry = geoData.country;
    }

    const { data: location, error } = await supabase
      .from('locations')
      .insert({
        id: randomUUID(),
        latitude: lat,
        longitude: lng,
        country: locationCountry,
        difficulty: difficulty || 3,
        hints: hints || [],
        contributor_id: req.userId,
      })
      .select()
      .single();

    if (error) {
      throw new AppError(`Failed to create location: ${error.message}`, 500);
    }

    res.status(201).json({
      success: true,
      data: location,
    });
  })
);

/**
 * GET /locations/streetview/:id
 * Get Street View metadata for a location
 */
router.get(
  '/streetview/:id',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;

    const { data: location, error } = await supabase
      .from('locations')
      .select('latitude, longitude')
      .eq('id', id)
      .single();

    if (error || !location) {
      throw new AppError('Location not found', 404);
    }

    const metadata = await googleMapsService.getStreetViewMetadata(
      location.latitude,
      location.longitude
    );

    if (metadata.status !== 'OK') {
      throw new AppError('Street View not available for this location', 404);
    }

    res.json({
      success: true,
      data: {
        panoId: metadata.pano_id,
        location: metadata.location,
        date: metadata.date,
      },
    });
  })
);

export default router;
