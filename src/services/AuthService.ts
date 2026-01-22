import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
} from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb } from '../config/firebase';
import { User, UserType } from '../models/types';
import { isValidEmail, isValidPassword } from '../models/validation';

export class AuthService {
  private auth = getFirebaseAuth();
  private db = getFirebaseDb();
  private currentUser: User | null = null;

  /**
   * Register a new user
   * @param email User email
   * @param password User password
   * @param name User name
   * @param userType User type (jogger or customer)
   * @returns Created user
   */
  async register(
    email: string,
    password: string,
    name: string,
    userType: UserType
  ): Promise<User> {
    // Validate inputs
    if (!isValidEmail(email)) {
      throw new Error('Invalid email format');
    }

    if (!isValidPassword(password)) {
      throw new Error('Password must be at least 6 characters');
    }

    if (!name || name.trim().length === 0) {
      throw new Error('Name is required');
    }

    if (userType !== 'jogger' && userType !== 'customer') {
      throw new Error('User type must be either "jogger" or "customer"');
    }

    try {
      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(
        this.auth,
        email,
        password
      );

      const firebaseUser = userCredential.user;

      // Create user profile in Firestore
      const user: User = {
        id: firebaseUser.uid,
        email,
        name: name.trim(),
        userType,
        createdAt: new Date(),
      };

      await setDoc(doc(this.db, 'users', firebaseUser.uid), {
        email: user.email,
        name: user.name,
        userType: user.userType,
        createdAt: user.createdAt.toISOString(),
      });

      this.currentUser = user;
      return user;
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        throw new Error('Email is already registered');
      }
      throw error;
    }
  }

  /**
   * Login with email and password
   * @param email User email
   * @param password User password
   * @returns Logged in user
   */
  async login(email: string, password: string): Promise<User> {
    if (!isValidEmail(email)) {
      throw new Error('Invalid email format');
    }

    if (!password) {
      throw new Error('Password is required');
    }

    try {
      const userCredential = await signInWithEmailAndPassword(
        this.auth,
        email,
        password
      );

      const firebaseUser = userCredential.user;

      // Fetch user profile from Firestore
      const userDoc = await getDoc(doc(this.db, 'users', firebaseUser.uid));

      if (!userDoc.exists()) {
        throw new Error('User profile not found');
      }

      const userData = userDoc.data();
      const user: User = {
        id: firebaseUser.uid,
        email: userData.email,
        name: userData.name,
        userType: userData.userType,
        createdAt: new Date(userData.createdAt),
      };

      this.currentUser = user;
      return user;
    } catch (error: any) {
      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/user-not-found' ||
        error.code === 'auth/wrong-password'
      ) {
        throw new Error('Invalid email or password');
      }
      throw error;
    }
  }

  /**
   * Logout current user
   */
  async logout(): Promise<void> {
    await signOut(this.auth);
    this.currentUser = null;
  }

  /**
   * Get currently authenticated user
   * @returns Current user or null if not authenticated
   */
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  /**
   * Check if a user is currently authenticated
   * @returns true if authenticated, false otherwise
   */
  isAuthenticated(): boolean {
    return this.currentUser !== null;
  }
}