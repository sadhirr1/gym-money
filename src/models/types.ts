// Core data models for Jogger Grocery Delivery system

export type UserType = 'jogger' | 'customer';
export type RequestStatus = 'pending' | 'accepted' | 'completed' | 'cancelled';
export type RouteStatus = 'active' | 'inactive';

export interface User {
  id: string;
  email: string;
  name: string;
  userType: UserType;
  createdAt: Date;
}

export interface Location {
  address: string;
  latitude: number;
  longitude: number;
}

export interface GroceryItem {
  name: string;
  quantity?: number;
}

export interface DeliveryRequest {
  id: string;
  customerId: string;
  items: GroceryItem[];
  storeLocation: Location;
  deliveryLocation: Location;
  timeWindowStart: Date;
  timeWindowEnd: Date;
  status: RequestStatus;
  joggerId?: string;
  compensation: number;
  createdAt: Date;
  completedAt?: Date;
}

export interface JoggerRoute {
  id: string;
  joggerId: string;
  startLocation: Location;
  endLocation: Location;
  departureTime: Date;
  status: RouteStatus;
  acceptedRequestIds: string[];
  createdAt: Date;
}

export interface MatchedRequest {
  request: DeliveryRequest;
  distanceFromRoute: number;
  estimatedDetourTime: number;
}

// Input types for creating entities
export interface CreateDeliveryRequestInput {
  customerId: string;
  items: GroceryItem[];
  storeLocation: Location;
  deliveryLocation: Location;
  timeWindowStart: Date;
  timeWindowEnd: Date;
  compensation: number;
}

export interface CreateRouteInput {
  joggerId: string;
  startLocation: Location;
  endLocation: Location;
  departureTime: Date;
}