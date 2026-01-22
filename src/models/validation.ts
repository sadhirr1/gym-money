import { Location } from './types';

/**
 * Validates that a location has all required fields
 * @param location Location to validate
 * @returns true if valid, false otherwise
 */
export function isValidLocation(location: Location): boolean {
  if (!location) return false;
  
  return (
    typeof location.address === 'string' &&
    location.address.trim().length > 0 &&
    typeof location.latitude === 'number' &&
    typeof location.longitude === 'number' &&
    !isNaN(location.latitude) &&
    !isNaN(location.longitude) &&
    location.latitude >= -90 &&
    location.latitude <= 90 &&
    location.longitude >= -180 &&
    location.longitude <= 180
  );
}

/**
 * Validates that a time falls within early morning hours (5 AM to 9 AM)
 * @param time Date to validate
 * @returns true if time is between 5 AM and 9 AM, false otherwise
 */
export function isEarlyMorningTime(time: Date): boolean {
  if (!(time instanceof Date) || isNaN(time.getTime())) {
    return false;
  }
  
  const hours = time.getHours();
  return hours >= 5 && hours < 9;
}

/**
 * Validates email format using a simple regex
 * @param email Email string to validate
 * @returns true if email format is valid, false otherwise
 */
export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') {
    return false;
  }
  
  // Basic email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates that a password meets minimum requirements
 * @param password Password string to validate
 * @returns true if password is valid, false otherwise
 */
export function isValidPassword(password: string): boolean {
  if (!password || typeof password !== 'string') {
    return false;
  }
  
  // Minimum 6 characters for Firebase Auth
  return password.length >= 6;
}