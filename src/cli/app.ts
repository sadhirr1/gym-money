import { initializeFirebase } from '../config/firebase';
import { AuthService } from '../services/AuthService';
import { DeliveryRequestService } from '../services/DeliveryRequestService';
import { JoggerRouteService } from '../services/JoggerRouteService';
import { MatchingService } from '../services/MatchingService';
import { User } from '../models/types';
import {
  displayMainMenu,
  displayRoleBasedMenu,
} from './menus';
import {
  prompt,
  displayHeader,
  displayError,
  displaySuccess,
  clearConsole,
} from './utils';
import { createRequestFlow, viewRequestsFlow } from './customerFlows';
import {
  createRouteFlow,
  viewMatchesFlow,
  viewMyDeliveriesFlow,
  completeDeliveryFlow,
} from './joggerFlows';

/**
 * Main application class
 */
export class JoggerDeliveryApp {
  private authService: AuthService;
  private requestService: DeliveryRequestService;
  private routeService: JoggerRouteService;
  private matchingService: MatchingService;
  private currentUser: User | null = null;

  constructor() {
    try {
      // Initialize Firebase
      initializeFirebase();

      // Initialize services
      this.authService = new AuthService();
      this.requestService = new DeliveryRequestService();
      this.routeService = new JoggerRouteService();
      this.matchingService = new MatchingService(
        this.requestService,
        this.routeService
      );
    } catch (error: any) {
      console.error('\n❌ Firebase Configuration Error\n');
      console.error(error.message);
      console.error('\nPlease follow these steps:');
      console.error('1. Create a Firebase project at https://console.firebase.google.com');
      console.error('2. Enable Authentication (Email/Password provider)');
      console.error('3. Create a Firestore database');
      console.error('4. Copy .env.example to .env');
      console.error('5. Fill in your Firebase credentials in .env\n');
      process.exit(1);
    }
  }

  /**
   * Start the application
   */
  async start(): Promise<void> {
    clearConsole();
    console.log('Welcome to Jogger Grocery Delivery!\n');

    while (true) {
      if (!this.currentUser) {
        const action = await displayMainMenu();

        if (action === 'exit') {
          console.log('\nGoodbye!');
          process.exit(0);
        } else if (action === 'login') {
          await this.loginFlow();
        } else if (action === 'register') {
          await this.registerFlow();
        }
      } else {
        await this.authenticatedFlow();
      }
    }
  }

  /**
   * Login flow
   */
  private async loginFlow(): Promise<void> {
    displayHeader('Login');

    try {
      const email = await prompt('Email: ');
      const password = await prompt('Password: ');

      this.currentUser = await this.authService.login(email, password);
      displaySuccess(`Welcome back, ${this.currentUser.name}!`);
    } catch (error: any) {
      displayError(error.message);
    }
  }

  /**
   * Register flow
   */
  private async registerFlow(): Promise<void> {
    displayHeader('Register');

    try {
      const name = await prompt('Name: ');
      const email = await prompt('Email: ');
      const password = await prompt('Password (min 6 characters): ');
      const userTypeInput = await prompt('User type (jogger/customer): ');

      const userType =
        userTypeInput.toLowerCase() === 'jogger' ? 'jogger' : 'customer';

      this.currentUser = await this.authService.register(
        email,
        password,
        name,
        userType
      );
      displaySuccess(`Account created successfully! Welcome, ${name}!`);
    } catch (error: any) {
      displayError(error.message);
    }
  }

  /**
   * Authenticated user flow
   */
  private async authenticatedFlow(): Promise<void> {
    if (!this.currentUser) return;

    const action = await displayRoleBasedMenu(this.currentUser);

    if (action === 'logout') {
      await this.authService.logout();
      this.currentUser = null;
      displaySuccess('Logged out successfully');
      return;
    }

    // Customer actions
    if (this.currentUser.userType === 'customer') {
      if (action === 'create-request') {
        await createRequestFlow(this.currentUser, this.requestService);
      } else if (action === 'view-requests') {
        await viewRequestsFlow(this.currentUser, this.requestService);
      }
    }

    // Jogger actions
    if (this.currentUser.userType === 'jogger') {
      if (action === 'create-route') {
        await createRouteFlow(this.currentUser, this.routeService);
      } else if (action === 'view-matches') {
        await viewMatchesFlow(this.currentUser, this.matchingService);
      } else if (action === 'my-deliveries') {
        await viewMyDeliveriesFlow(
          this.currentUser,
          this.routeService,
          this.requestService
        );
      } else if (action === 'complete-delivery') {
        await completeDeliveryFlow(
          this.currentUser,
          this.routeService,
          this.requestService
        );
      }
    }
  }
}

/**
 * Run the application
 */
if (require.main === module) {
  const app = new JoggerDeliveryApp();
  app.start().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}