import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import { getFirebaseDb } from '../config/firebase';
import {
  DeliveryRequest,
  CreateDeliveryRequestInput,
  RequestStatus,
} from '../models/types';
import { isValidLocation, isEarlyMorningTime } from '../models/validation';

export class DeliveryRequestService {
  private db = getFirebaseDb();
  private collectionName = 'deliveryRequests';

  /**
   * Create a new delivery request
   * @param input Delivery request input data
   * @returns Created delivery request
   */
  async createRequest(
    input: CreateDeliveryRequestInput
  ): Promise<DeliveryRequest> {
    // Validate locations
    if (!isValidLocation(input.storeLocation)) {
      throw new Error('Invalid store location');
    }

    if (!isValidLocation(input.deliveryLocation)) {
      throw new Error('Invalid delivery location');
    }

    // Validate time windows
    if (!isEarlyMorningTime(input.timeWindowStart)) {
      throw new Error('Time window start must be between 5 AM and 9 AM');
    }

    if (!isEarlyMorningTime(input.timeWindowEnd)) {
      throw new Error('Time window end must be between 5 AM and 9 AM');
    }

    if (input.timeWindowEnd <= input.timeWindowStart) {
      throw new Error('Time window end must be after start');
    }

    // Validate items
    if (!input.items || input.items.length === 0) {
      throw new Error('At least one item is required');
    }

    // Generate unique ID
    const requestRef = doc(collection(this.db, this.collectionName));
    const requestId = requestRef.id;

    const request: DeliveryRequest = {
      id: requestId,
      customerId: input.customerId,
      items: input.items,
      storeLocation: input.storeLocation,
      deliveryLocation: input.deliveryLocation,
      timeWindowStart: input.timeWindowStart,
      timeWindowEnd: input.timeWindowEnd,
      status: 'pending',
      compensation: input.compensation,
      createdAt: new Date(),
    };

    // Store in Firestore
    await setDoc(requestRef, {
      customerId: request.customerId,
      items: request.items,
      storeLocation: request.storeLocation,
      deliveryLocation: request.deliveryLocation,
      timeWindowStart: Timestamp.fromDate(request.timeWindowStart),
      timeWindowEnd: Timestamp.fromDate(request.timeWindowEnd),
      status: request.status,
      compensation: request.compensation,
      createdAt: Timestamp.fromDate(request.createdAt),
    });

    return request;
  }

  /**
   * Get a delivery request by ID
   * @param requestId Request ID
   * @returns Delivery request or null if not found
   */
  async getRequest(requestId: string): Promise<DeliveryRequest | null> {
    const requestDoc = await getDoc(
      doc(this.db, this.collectionName, requestId)
    );

    if (!requestDoc.exists()) {
      return null;
    }

    return this.mapDocToRequest(requestId, requestDoc.data());
  }

  /**
   * Get all delivery requests for a customer
   * @param customerId Customer ID
   * @returns Array of delivery requests
   */
  async getRequestsByCustomer(customerId: string): Promise<DeliveryRequest[]> {
    const q = query(
      collection(this.db, this.collectionName),
      where('customerId', '==', customerId)
    );

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) =>
      this.mapDocToRequest(doc.id, doc.data())
    );
  }

  /**
   * Get all pending delivery requests
   * @returns Array of pending delivery requests
   */
  async getPendingRequests(): Promise<DeliveryRequest[]> {
    const q = query(
      collection(this.db, this.collectionName),
      where('status', '==', 'pending')
    );

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) =>
      this.mapDocToRequest(doc.id, doc.data())
    );
  }

  /**
   * Update the status of a delivery request
   * @param requestId Request ID
   * @param status New status
   * @param joggerId Optional jogger ID (for accepted status)
   */
  async updateRequestStatus(
    requestId: string,
    status: RequestStatus,
    joggerId?: string
  ): Promise<void> {
    const requestRef = doc(this.db, this.collectionName, requestId);
    const updateData: any = { status };

    if (joggerId) {
      updateData.joggerId = joggerId;
    }

    await updateDoc(requestRef, updateData);
  }

  /**
   * Mark a delivery as completed
   * @param requestId Request ID
   */
  async completeDelivery(requestId: string): Promise<void> {
    const requestRef = doc(this.db, this.collectionName, requestId);
    
    await updateDoc(requestRef, {
      status: 'completed',
      completedAt: Timestamp.fromDate(new Date()),
    });
  }

  /**
   * Map Firestore document data to DeliveryRequest
   */
  private mapDocToRequest(id: string, data: any): DeliveryRequest {
    return {
      id,
      customerId: data.customerId,
      items: data.items,
      storeLocation: data.storeLocation,
      deliveryLocation: data.deliveryLocation,
      timeWindowStart: data.timeWindowStart.toDate(),
      timeWindowEnd: data.timeWindowEnd.toDate(),
      status: data.status,
      joggerId: data.joggerId,
      compensation: data.compensation,
      createdAt: data.createdAt.toDate(),
      completedAt: data.completedAt ? data.completedAt.toDate() : undefined,
    };
  }
}