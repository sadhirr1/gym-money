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
import { JoggerRoute, CreateRouteInput } from '../models/types';
import { isValidLocation, isEarlyMorningTime } from '../models/validation';

export class JoggerRouteService {
  private db = getFirebaseDb();
  private collectionName = 'joggerRoutes';

  async createRoute(input: CreateRouteInput): Promise<JoggerRoute> {
    if (!isValidLocation(input.startLocation)) {
      throw new Error('Invalid start location');
    }
    if (!isValidLocation(input.endLocation)) {
      throw new Error('Invalid end location');
    }
    if (!isEarlyMorningTime(input.departureTime)) {
      throw new Error('Departure time must be between 5 AM and 9 AM');
    }

    const routeRef = doc(collection(this.db, this.collectionName));
    const routeId = routeRef.id;

    const route: JoggerRoute = {
      id: routeId,
      joggerId: input.joggerId,
      startLocation: input.startLocation,
      endLocation: input.endLocation,
      departureTime: input.departureTime,
      status: 'active',
      acceptedRequestIds: [],
      createdAt: new Date(),
    };

    await setDoc(routeRef, {
      joggerId: route.joggerId,
      startLocation: route.startLocation,
      endLocation: route.endLocation,
      departureTime: Timestamp.fromDate(route.departureTime),
      status: route.status,
      acceptedRequestIds: route.acceptedRequestIds,
      createdAt: Timestamp.fromDate(route.createdAt),
    });

    return route;
  }

  async getRoute(routeId: string): Promise<JoggerRoute | null> {
    const routeDoc = await getDoc(doc(this.db, this.collectionName, routeId));
    if (!routeDoc.exists()) return null;
    return this.mapDocToRoute(routeId, routeDoc.data());
  }

  async getRoutesByJogger(joggerId: string): Promise<JoggerRoute[]> {
    const q = query(
      collection(this.db, this.collectionName),
      where('joggerId', '==', joggerId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) =>
      this.mapDocToRoute(doc.id, doc.data())
    );
  }

  async getActiveRoutes(): Promise<JoggerRoute[]> {
    const q = query(
      collection(this.db, this.collectionName),
      where('status', '==', 'active')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) =>
      this.mapDocToRoute(doc.id, doc.data())
    );
  }

  async deactivateRoute(routeId: string): Promise<void> {
    const routeRef = doc(this.db, this.collectionName, routeId);
    await updateDoc(routeRef, { status: 'inactive' });
  }

  async addAcceptedRequest(routeId: string, requestId: string): Promise<void> {
    const route = await this.getRoute(routeId);
    if (!route) throw new Error('Route not found');

    const updatedRequestIds = [...route.acceptedRequestIds, requestId];
    const routeRef = doc(this.db, this.collectionName, routeId);
    await updateDoc(routeRef, { acceptedRequestIds: updatedRequestIds });
  }

  private mapDocToRoute(id: string, data: any): JoggerRoute {
    return {
      id,
      joggerId: data.joggerId,
      startLocation: data.startLocation,
      endLocation: data.endLocation,
      departureTime: data.departureTime.toDate(),
      status: data.status,
      acceptedRequestIds: data.acceptedRequestIds || [],
      createdAt: data.createdAt.toDate(),
    };
  }
}