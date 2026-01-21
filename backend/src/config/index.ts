import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const config = {
  // Server
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isDev: process.env.NODE_ENV !== 'production',

  // Google Maps
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',

  // Supabase
  supabase: {
    url: process.env.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  // Game Settings
  game: {
    maxRoundsPerMatch: parseInt(process.env.MAX_ROUNDS_PER_MATCH || '5', 10),
    roundTimeSeconds: parseInt(process.env.ROUND_TIME_SECONDS || '120', 10),
    eloKFactor: parseInt(process.env.ELO_K_FACTOR || '32', 10),
  },

  // Scoring
  scoring: {
    maxScore: 5000,
    maxDistance: 20000, // km - half of Earth's circumference
  },
};

// Validate required config
export function validateConfig(): void {
  const required = ['googleMapsApiKey'];
  const missing = required.filter((key) => !config[key as keyof typeof config]);
  
  if (missing.length > 0) {
    console.warn(`⚠️  Missing configuration: ${missing.join(', ')}`);
  }

  if (config.googleMapsApiKey) {
    console.log('✅ Google Maps API Key configured');
  }
}

export default config;
