import { JoggerRouteService } from '../services/JoggerRouteService';
import { DeliveryRequestService } from '../services/DeliveryRequestService';
import { MatchingService } from '../services/MatchingService';
import { User, Location } from '../models/types';
import {
  prompt,
  displayHeader,
  displayError,
  displaySuccess,
  pressEnterToContinue,
} from './utils';

/**
 * Create a jogger route flow
 */
export async function createRouteFlow(
  user: User,
  routeService: JoggerRouteService
): Promise<void> {
  displayHeader('Create Jogger Route');

  try {
    // Get start location
    console.log('Start Location:');
    const startAddress = await prompt('  Address: ');
    const startLat = parseFloat(await prompt('  Latitude: '));
    const startLon = parseFloat(await prompt('  Longitude: '));

    const startLocation: Location = {
      address: startAddress,
      latitude: startLat,
      longitude: startLon,
    };

    // Get end location
    console.log('\nEnd Location:');
    const endAddress = await prompt('  Address: ');
    const endLat = parseFloat(await prompt('  Latitude: '));
    const endLon = parseFloat(await prompt('  Longitude: '));

    const endLocation: Location = {
      address: endAddress,
      latitude: endLat,
      longitude: endLon,
    };

    // Get departure time
    const departureTimeStr = await prompt(
      '\nDeparture time (format: YYYY-MM-DD HH:MM): '
    );
    const departureTime = new Date(departureTimeStr);

    // Create route
    const route = await routeService.createRoute({
      joggerId: user.id,
      startLocation,
      endLocation,
      departureTime,
    });

    displaySuccess(`Route created successfully! ID: ${route.id}`);
  } catch (error: any) {
    displayError(error.message);
  }

  await pressEnterToContinue();
}

/**
 * View available matches flow
 */
export async function viewMatchesFlow(
  user: User,
  matchingService: MatchingService
): Promise<void> {
  displayHeader('Available Delivery Matches');

  try {
    const matches = await matchingService.findMatchesForJogger(user.id);

    if (matches.length === 0) {
      console.log('No matching delivery requests found.');
      await pressEnterToContinue();
      return;
    }

    console.log(`Found ${matches.length} matching request(s):\n`);

    for (let i = 0; i < matches.length; i++) {
      const match = matches[i];
      const request = match.request;

      console.log(`${i + 1}. Request ID: ${request.id}`);
      console.log(`   Items: ${request.items.map((item) => item.name).join(', ')}`);
      console.log(`   Store: ${request.storeLocation.address}`);
      console.log(`   Delivery: ${request.deliveryLocation.address}`);
      console.log(`   Compensation: $${request.compensation}`);
      console.log(`   Distance from route: ${match.distanceFromRoute.toFixed(2)} km`);
      console.log(`   Estimated detour time: ${match.estimatedDetourTime.toFixed(0)} minutes`);
      console.log();
    }

    // Ask if user wants to accept a request
    const acceptChoice = await prompt(
      'Enter request number to accept (or press Enter to skip): '
    );

    if (acceptChoice.trim()) {
      const index = parseInt(acceptChoice, 10) - 1;
      if (index >= 0 && index < matches.length) {
        const selectedRequest = matches[index].request;
        await matchingService.acceptRequest(user.id, selectedRequest.id);
        displaySuccess('Request accepted successfully!');
      } else {
        displayError('Invalid selection');
      }
    }
  } catch (error: any) {
    displayError(error.message);
  }

  await pressEnterToContinue();
}

/**
 * View accepted deliveries flow
 */
export async function viewMyDeliveriesFlow(
  user: User,
  routeService: JoggerRouteService,
  requestService: DeliveryRequestService
): Promise<void> {
  displayHeader('My Accepted Deliveries');

  try {
    const routes = await routeService.getRoutesByJogger(user.id);
    const activeRoute = routes.find((r) => r.status === 'active');

    if (!activeRoute || activeRoute.acceptedRequestIds.length === 0) {
      console.log('You have no accepted deliveries.');
      await pressEnterToContinue();
      return;
    }

    console.log(`Active Route: ${activeRoute.startLocation.address} → ${activeRoute.endLocation.address}`);
    console.log(`Departure: ${activeRoute.departureTime.toLocaleString()}\n`);

    for (const requestId of activeRoute.acceptedRequestIds) {
      const request = await requestService.getRequest(requestId);
      if (!request) continue;

      console.log(`${'='.repeat(50)}`);
      console.log(`Request ID: ${request.id}`);
      console.log(`Status: ${request.status.toUpperCase()}`);
      console.log(`Items: ${request.items.map((i) => i.name).join(', ')}`);
      console.log(`Store: ${request.storeLocation.address}`);
      console.log(`Delivery: ${request.deliveryLocation.address}`);
      console.log(`Compensation: $${request.compensation}`);
      console.log();
    }

    console.log(`${'='.repeat(50)}`);
  } catch (error: any) {
    displayError(error.message);
  }

  await pressEnterToContinue();
}

/**
 * Complete delivery flow
 */
export async function completeDeliveryFlow(
  user: User,
  routeService: JoggerRouteService,
  requestService: DeliveryRequestService
): Promise<void> {
  displayHeader('Complete Delivery');

  try {
    const routes = await routeService.getRoutesByJogger(user.id);
    const activeRoute = routes.find((r) => r.status === 'active');

    if (!activeRoute || activeRoute.acceptedRequestIds.length === 0) {
      console.log('You have no accepted deliveries to complete.');
      await pressEnterToContinue();
      return;
    }

    // Get accepted requests
    const acceptedRequests = [];
    for (const requestId of activeRoute.acceptedRequestIds) {
      const request = await requestService.getRequest(requestId);
      if (request && request.status === 'accepted') {
        acceptedRequests.push(request);
      }
    }

    if (acceptedRequests.length === 0) {
      console.log('No deliveries to complete.');
      await pressEnterToContinue();
      return;
    }

    // Display accepted requests
    console.log('Accepted Deliveries:\n');
    acceptedRequests.forEach((request, index) => {
      console.log(`${index + 1}. Request ID: ${request.id}`);
      console.log(`   Items: ${request.items.map((i) => i.name).join(', ')}`);
      console.log(`   Delivery: ${request.deliveryLocation.address}`);
      console.log();
    });

    // Ask which to complete
    const completeChoice = await prompt(
      'Enter request number to mark as completed: '
    );

    const index = parseInt(completeChoice, 10) - 1;
    if (index >= 0 && index < acceptedRequests.length) {
      const selectedRequest = acceptedRequests[index];
      await requestService.completeDelivery(selectedRequest.id);
      displaySuccess('Delivery marked as completed!');
    } else {
      displayError('Invalid selection');
    }
  } catch (error: any) {
    displayError(error.message);
  }

  await pressEnterToContinue();
}