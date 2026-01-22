import { DeliveryRequestService } from './DeliveryRequestService';
import { JoggerRouteService } from './JoggerRouteService';
import {
  DeliveryRequest,
  JoggerRoute,
  MatchedRequest,
  Location,
} from '../models/types';
import {
  calculateDistance,
  calculateMinDistanceToRoute,
  isWithinRouteThreshold,
} from '../utils/distance';

export class MatchingService {
  private requestService: DeliveryRequestService;
  private routeService: JoggerRouteService;
  private readonly DISTANCE_THRESHOLD_KM = 1;

  constructor(
    requestService: DeliveryRequestService,
    routeService: JoggerRouteService
  ) {
    this.requestService = requestService;
    this.routeService = routeService;
  }

  async findMatchesForRoute(routeId: string): Promise<MatchedRequest[]> {
    const route = await this.routeService.getRoute(routeId);
    if (!route) throw new Error('Route not found');

    const pendingRequests = await this.requestService.getPendingRequests();
    const matches: MatchedRequest[] = [];

    for (const request of pendingRequests) {
      const storeWithinThreshold = isWithinRouteThreshold(
        request.storeLocation,
        route,
        this.DISTANCE_THRESHOLD_KM
      );

      const deliveryWithinThreshold = isWithinRouteThreshold(
        request.deliveryLocation,
        route,
        this.DISTANCE_THRESHOLD_KM
      );

      if (!storeWithinThreshold || !deliveryWithinThreshold) continue;
      if (!this.isTimeCompatible(route, request)) continue;

      const storeDistance = calculateMinDistanceToRoute(request.storeLocation, route);
      const deliveryDistance = calculateMinDistanceToRoute(request.deliveryLocation, route);
      const maxDistance = Math.max(storeDistance, deliveryDistance);
      const estimatedDetourTime = maxDistance * 10;

      matches.push({
        request,
        distanceFromRoute: maxDistance,
        estimatedDetourTime,
      });
    }

    matches.sort((a, b) => a.distanceFromRoute - b.distanceFromRoute);
    return matches;
  }

  async findMatchesForJogger(joggerId: string): Promise<MatchedRequest[]> {
    const routes = await this.routeService.getRoutesByJogger(joggerId);
    const activeRoute = routes.find((r) => r.status === 'active');
    if (!activeRoute) return [];
    return this.findMatchesForRoute(activeRoute.id);
  }

  async acceptRequest(joggerId: string, requestId: string): Promise<void> {
    const request = await this.requestService.getRequest(requestId);
    if (!request) throw new Error('Request not found');
    if (request.status !== 'pending') throw new Error('Request is no longer available');

    const routes = await this.routeService.getRoutesByJogger(joggerId);
    const activeRoute = routes.find((r) => r.status === 'active');
    if (!activeRoute) throw new Error('No active route found for jogger');

    const hasConflict = await this.hasTimeConflict(activeRoute, request);
    if (hasConflict) throw new Error('Time conflict with already accepted request');

    await this.requestService.updateRequestStatus(requestId, 'accepted', joggerId);
    await this.routeService.addAcceptedRequest(activeRoute.id, requestId);
  }

  calculateDistance(point1: Location, point2: Location): number {
    return calculateDistance(point1, point2);
  }

  private isTimeCompatible(route: JoggerRoute, request: DeliveryRequest): boolean {
    const departureTime = route.departureTime.getTime();
    const windowStart = request.timeWindowStart.getTime();
    const windowEnd = request.timeWindowEnd.getTime();
    return departureTime >= windowStart && departureTime <= windowEnd;
  }

  private async hasTimeConflict(route: JoggerRoute, newRequest: DeliveryRequest): Promise<boolean> {
    const acceptedRequests = await Promise.all(
      route.acceptedRequestIds.map((id) => this.requestService.getRequest(id))
    );

    for (const existingRequest of acceptedRequests) {
      if (!existingRequest) continue;

      const newStart = newRequest.timeWindowStart.getTime();
      const newEnd = newRequest.timeWindowEnd.getTime();
      const existingStart = existingRequest.timeWindowStart.getTime();
      const existingEnd = existingRequest.timeWindowEnd.getTime();

      if (newStart < existingEnd && newEnd > existingStart) return true;
    }
    return false;
  }
}