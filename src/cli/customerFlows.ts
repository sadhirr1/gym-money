import { DeliveryRequestService } from '../services/DeliveryRequestService';
import { User, Location, GroceryItem } from '../models/types';
import {
  prompt,
  displayHeader,
  displayError,
  displaySuccess,
  pressEnterToContinue,
} from './utils';

/**
 * Create a delivery request flow
 */
export async function createRequestFlow(
  user: User,
  requestService: DeliveryRequestService
): Promise<void> {
  displayHeader('Create Delivery Request');

  try {
    // Get items
    const itemsInput = await prompt(
      'Enter items (comma-separated, e.g., "milk, bread, eggs"): '
    );
    const items: GroceryItem[] = itemsInput
      .split(',')
      .map((item) => ({ name: item.trim() }))
      .filter((item) => item.name.length > 0);

    if (items.length === 0) {
      displayError('At least one item is required');
      await pressEnterToContinue();
      return;
    }

    // Get store location
    console.log('\nStore Location:');
    const storeAddress = await prompt('  Address: ');
    const storeLat = parseFloat(await prompt('  Latitude: '));
    const storeLon = parseFloat(await prompt('  Longitude: '));

    const storeLocation: Location = {
      address: storeAddress,
      latitude: storeLat,
      longitude: storeLon,
    };

    // Get delivery location
    console.log('\nDelivery Location:');
    const deliveryAddress = await prompt('  Address: ');
    const deliveryLat = parseFloat(await prompt('  Latitude: '));
    const deliveryLon = parseFloat(await prompt('  Longitude: '));

    const deliveryLocation: Location = {
      address: deliveryAddress,
      latitude: deliveryLat,
      longitude: deliveryLon,
    };

    // Get time window
    console.log('\nTime Window (format: YYYY-MM-DD HH:MM):');
    const startTimeStr = await prompt('  Start time: ');
    const endTimeStr = await prompt('  End time: ');

    const timeWindowStart = new Date(startTimeStr);
    const timeWindowEnd = new Date(endTimeStr);

    // Get compensation
    const compensationStr = await prompt('\nCompensation amount ($): ');
    const compensation = parseFloat(compensationStr);

    // Create request
    const request = await requestService.createRequest({
      customerId: user.id,
      items,
      storeLocation,
      deliveryLocation,
      timeWindowStart,
      timeWindowEnd,
      compensation,
    });

    displaySuccess(`Request created successfully! ID: ${request.id}`);
  } catch (error: any) {
    displayError(error.message);
  }

  await pressEnterToContinue();
}

/**
 * View customer's requests flow
 */
export async function viewRequestsFlow(
  user: User,
  requestService: DeliveryRequestService
): Promise<void> {
  displayHeader('My Delivery Requests');

  try {
    const requests = await requestService.getRequestsByCustomer(user.id);

    if (requests.length === 0) {
      console.log('You have no delivery requests.');
      await pressEnterToContinue();
      return;
    }

    for (const request of requests) {
      console.log(`\n${'='.repeat(50)}`);
      console.log(`Request ID: ${request.id}`);
      console.log(`Status: ${request.status.toUpperCase()}`);
      console.log(`Items: ${request.items.map((i) => i.name).join(', ')}`);
      console.log(`Store: ${request.storeLocation.address}`);
      console.log(`Delivery: ${request.deliveryLocation.address}`);
      console.log(
        `Time Window: ${request.timeWindowStart.toLocaleString()} - ${request.timeWindowEnd.toLocaleString()}`
      );
      console.log(`Compensation: $${request.compensation}`);
      console.log(`Created: ${request.createdAt.toLocaleString()}`);

      if (request.status === 'accepted' && request.joggerId) {
        console.log(`Jogger ID: ${request.joggerId}`);
        console.log(
          `Estimated Delivery: ${request.timeWindowEnd.toLocaleString()}`
        );
      }

      if (request.status === 'pending') {
        const now = new Date();
        const timeRemaining = request.timeWindowEnd.getTime() - now.getTime();
        const hoursRemaining = Math.max(0, timeRemaining / (1000 * 60 * 60));
        console.log(`Time Remaining: ${hoursRemaining.toFixed(1)} hours`);
      }

      if (request.completedAt) {
        console.log(`Completed: ${request.completedAt.toLocaleString()}`);
      }
    }

    console.log(`\n${'='.repeat(50)}`);
  } catch (error: any) {
    displayError(error.message);
  }

  await pressEnterToContinue();
}