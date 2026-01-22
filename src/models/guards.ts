import {
  User,
  Location,
  GroceryItem,
  DeliveryRequest,
  JoggerRoute,
  UserType,
  RequestStatus,
  RouteStatus,
} from './types';

/**
 * Type guard for UserType
 */
export function isUserType(value: any): value is UserType {
  return value === 'jogger' || value === 'customer';
}

/**
 * Type guard for RequestStatus
 */
export function isRequestStatus(value: any): value is RequestStatus {
  return (
    value === 'pending' ||
    value === 'accepted' ||
    value === 'completed' ||
    value === 'cancelled'
  );
}

/**
 * Type guard for RouteStatus
 */
export function isRouteStatus(value: any): value is RouteStatus {
  return value === 'active' || value === 'inactive';
}

/**
 * Type guard for Location
 */
export function isLocation(value: any): value is Location {
  return (
    value &&
    typeof value === 'object' &&
    typeof value.address === 'string' &&
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number'
  );
}

/**
 * Type guard for GroceryItem
 */
export function isGroceryItem(value: any): value is GroceryItem {
  return (
    value &&
    typeof value === 'object' &&
    typeof value.name === 'string' &&
    (value.quantity === undefined || typeof value.quantity === 'number')
  );
}

/**
 * Type guard for User
 */
export function isUser(value: any): value is User {
  return (
    value &&
    typeof value === 'object' &&
    typeof value.id === 'string' &&
    typeof value.email === 'string' &&
    typeof value.name === 'string' &&
    isUserType(value.userType) &&
    value.createdAt instanceof Date
  );
}

/**
 * Type guard for DeliveryRequest
 */
export function isDeliveryRequest(value: any): value is DeliveryRequest {
  return (
    value &&
    typeof value === 'object' &&
    typeof value.id === 'string' &&
    typeof value.customerId === 'string' &&
    Array.isArray(value.items) &&
    value.items.every(isGroceryItem) &&
    isLocation(value.storeLocation) &&
    isLocation(value.deliveryLocation) &&
    value.timeWindowStart instanceof Date &&
    value.timeWindowEnd instanceof Date &&
    isRequestStatus(value.status) &&
    typeof value.compensation === 'number' &&
    value.createdAt instanceof Date &&
    (value.joggerId === undefined || typeof value.joggerId === 'string') &&
    (value.completedAt === undefined || value.completedAt instanceof Date)
  );
}

/**
 * Type guard for JoggerRoute
 */
export function isJoggerRoute(value: any): value is JoggerRoute {
  return (
    value &&
    typeof value === 'object' &&
    typeof value.id === 'string' &&
    typeof value.joggerId === 'string' &&
    isLocation(value.startLocation) &&
    isLocation(value.endLocation) &&
    value.departureTime instanceof Date &&
    isRouteStatus(value.status) &&
    Array.isArray(value.acceptedRequestIds) &&
    value.acceptedRequestIds.every((id: any) => typeof id === 'string') &&
    value.createdAt instanceof Date
  );
}