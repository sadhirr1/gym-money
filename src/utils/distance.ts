import { Location, JoggerRoute } from '../models/types';

/**
 * Convert degrees to radians
 */
function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate the straight-line distance between two points using the Haversine formula
 * @param lat1 Latitude of first point
 * @param lon1 Longitude of first point
 * @param lat2 Latitude of second point
 * @param lon2 Longitude of second point
 * @returns Distance in kilometers
 */
export function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculate distance between two locations
 * @param loc1 First location
 * @param loc2 Second location
 * @returns Distance in kilometers
 */
export function calculateDistance(loc1: Location, loc2: Location): number {
  return haversineDistance(
    loc1.latitude,
    loc1.longitude,
    loc2.latitude,
    loc2.longitude
  );
}

/**
 * Calculate the minimum distance from a point to a route (considering start and end points)
 * @param point Location to measure from
 * @param route Jogger route with start and end locations
 * @returns Minimum distance in kilometers
 */
export function calculateMinDistanceToRoute(
  point: Location,
  route: JoggerRoute
): number {
  const distanceToStart = calculateDistance(point, route.startLocation);
  const distanceToEnd = calculateDistance(point, route.endLocation);
  
  return Math.min(distanceToStart, distanceToEnd);
}

/**
 * Check if a location is within a certain distance threshold from a route
 * @param location Location to check
 * @param route Jogger route
 * @param thresholdKm Distance threshold in kilometers (default: 1 km)
 * @returns true if location is within threshold, false otherwise
 */
export function isWithinRouteThreshold(
  location: Location,
  route: JoggerRoute,
  thresholdKm: number = 1
): boolean {
  const minDistance = calculateMinDistanceToRoute(location, route);
  return minDistance <= thresholdKm;
}