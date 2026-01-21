import axios from 'axios';
import { config } from '../config';

interface StreetViewLocation {
  lat: number;
  lng: number;
  panoId?: string;
  country?: string;
  heading?: number;
}

interface StreetViewMetadata {
  status: string;
  pano_id?: string;
  location?: {
    lat: number;
    lng: number;
  };
  date?: string;
}

/**
 * Service for interacting with Google Maps APIs
 * Handles Street View panorama fetching and validation
 */
export class GoogleMapsService {
  private apiKey: string;
  private baseUrl = 'https://maps.googleapis.com/maps/api';

  constructor() {
    this.apiKey = config.googleMapsApiKey;
    if (!this.apiKey) {
      console.warn('⚠️  Google Maps API key not configured');
    }
  }

  /**
   * Check if a location has Street View coverage
   */
  async hasStreetViewCoverage(lat: number, lng: number, radius: number = 50): Promise<boolean> {
    try {
      const metadata = await this.getStreetViewMetadata(lat, lng, radius);
      return metadata.status === 'OK';
    } catch (error) {
      console.error('Error checking Street View coverage:', error);
      return false;
    }
  }

  /**
   * Get Street View metadata for a location
   */
  async getStreetViewMetadata(lat: number, lng: number, radius: number = 50): Promise<StreetViewMetadata> {
    try {
      const response = await axios.get(`${this.baseUrl}/streetview/metadata`, {
        params: {
          location: `${lat},${lng}`,
          radius,
          key: this.apiKey,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching Street View metadata:', error);
      return { status: 'ERROR' };
    }
  }

  /**
   * Get Street View image URL for embedding
   */
  getStreetViewImageUrl(lat: number, lng: number, options: {
    width?: number;
    height?: number;
    heading?: number;
    pitch?: number;
    fov?: number;
  } = {}): string {
    const { width = 640, height = 480, heading = 0, pitch = 0, fov = 90 } = options;
    
    const params = new URLSearchParams({
      location: `${lat},${lng}`,
      size: `${width}x${height}`,
      heading: heading.toString(),
      pitch: pitch.toString(),
      fov: fov.toString(),
      key: this.apiKey,
    });

    return `${this.baseUrl}/streetview?${params.toString()}`;
  }

  /**
   * Get a random location with Street View coverage
   * Uses pre-defined location regions to ensure coverage
   */
  async getRandomStreetViewLocation(): Promise<StreetViewLocation | null> {
    // Regions with good Street View coverage
    const regions = [
      { name: 'Europe', minLat: 35, maxLat: 70, minLng: -10, maxLng: 40 },
      { name: 'North America', minLat: 25, maxLat: 50, minLng: -125, maxLng: -70 },
      { name: 'South America', minLat: -40, maxLat: 10, minLng: -80, maxLng: -35 },
      { name: 'Australia', minLat: -40, maxLat: -10, minLng: 110, maxLng: 155 },
      { name: 'Japan', minLat: 30, maxLat: 45, minLng: 129, maxLng: 146 },
      { name: 'South Africa', minLat: -35, maxLat: -22, minLng: 16, maxLng: 33 },
    ];

    const maxAttempts = 10;
    let attempts = 0;

    while (attempts < maxAttempts) {
      // Pick random region
      const region = regions[Math.floor(Math.random() * regions.length)];
      
      // Generate random coordinates within region
      const lat = Math.random() * (region.maxLat - region.minLat) + region.minLat;
      const lng = Math.random() * (region.maxLng - region.minLng) + region.minLng;

      // Check for Street View coverage with larger radius
      const metadata = await this.getStreetViewMetadata(lat, lng, 5000);
      
      if (metadata.status === 'OK' && metadata.location) {
        return {
          lat: metadata.location.lat,
          lng: metadata.location.lng,
          panoId: metadata.pano_id,
        };
      }

      attempts++;
    }

    console.warn('Could not find random Street View location after max attempts');
    return null;
  }

  /**
   * Calculate distance between two points using Haversine formula
   * Returns distance in kilometers
   */
  static calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = GoogleMapsService.toRadians(lat2 - lat1);
    const dLng = GoogleMapsService.toRadians(lng2 - lng1);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(GoogleMapsService.toRadians(lat1)) * 
      Math.cos(GoogleMapsService.toRadians(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    
    return R * c;
  }

  private static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Reverse geocode coordinates to get country/city info
   */
  async reverseGeocode(lat: number, lng: number): Promise<{ country?: string; city?: string }> {
    try {
      const response = await axios.get(`${this.baseUrl}/geocode/json`, {
        params: {
          latlng: `${lat},${lng}`,
          key: this.apiKey,
          result_type: 'country|locality',
        },
      });

      if (response.data.status === 'OK' && response.data.results.length > 0) {
        const result = response.data.results[0];
        let country: string | undefined;
        let city: string | undefined;

        for (const component of result.address_components) {
          if (component.types.includes('country')) {
            country = component.long_name;
          }
          if (component.types.includes('locality')) {
            city = component.long_name;
          }
        }

        return { country, city };
      }

      return {};
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      return {};
    }
  }
}

export const googleMapsService = new GoogleMapsService();
export default googleMapsService;
