import { User } from '../models/types';
import { displayMenu, displayHeader } from './utils';

/**
 * Display main menu (before login)
 * @returns Selected option: 'login', 'register', or 'exit'
 */
export async function displayMainMenu(): Promise<'login' | 'register' | 'exit'> {
  displayHeader('Jogger Grocery Delivery');
  
  const options = ['Login', 'Register', 'Exit'];
  const selection = await displayMenu('Main Menu', options);
  
  switch (selection) {
    case 0:
      return 'login';
    case 1:
      return 'register';
    case 2:
      return 'exit';
    default:
      return 'exit';
  }
}

/**
 * Display customer menu
 * @returns Selected option
 */
export async function displayCustomerMenu(): Promise<
  'create-request' | 'view-requests' | 'logout'
> {
  displayHeader('Customer Menu');
  
  const options = ['Create Delivery Request', 'View My Requests', 'Logout'];
  const selection = await displayMenu('What would you like to do?', options);
  
  switch (selection) {
    case 0:
      return 'create-request';
    case 1:
      return 'view-requests';
    case 2:
      return 'logout';
    default:
      return 'logout';
  }
}

/**
 * Display jogger menu
 * @returns Selected option
 */
export async function displayJoggerMenu(): Promise<
  | 'create-route'
  | 'view-matches'
  | 'my-deliveries'
  | 'complete-delivery'
  | 'logout'
> {
  displayHeader('Jogger Menu');
  
  const options = [
    'Create Route',
    'View Available Matches',
    'My Accepted Deliveries',
    'Complete Delivery',
    'Logout',
  ];
  const selection = await displayMenu('What would you like to do?', options);
  
  switch (selection) {
    case 0:
      return 'create-route';
    case 1:
      return 'view-matches';
    case 2:
      return 'my-deliveries';
    case 3:
      return 'complete-delivery';
    case 4:
      return 'logout';
    default:
      return 'logout';
  }
}

/**
 * Get role-based menu for authenticated user
 * @param user Authenticated user
 * @returns Menu action
 */
export async function displayRoleBasedMenu(
  user: User
): Promise<string> {
  if (user.userType === 'customer') {
    return displayCustomerMenu();
  } else {
    return displayJoggerMenu();
  }
}