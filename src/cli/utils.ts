import * as readline from 'readline';

/**
 * Create readline interface for CLI input
 */
export function createReadlineInterface(): readline.Interface {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

/**
 * Prompt user for input
 * @param question Question to ask
 * @returns User's response
 */
export function prompt(question: string): Promise<string> {
  const rl = createReadlineInterface();
  
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

/**
 * Display a menu and get user selection
 * @param title Menu title
 * @param options Array of menu options
 * @returns Selected option index (0-based)
 */
export async function displayMenu(
  title: string,
  options: string[]
): Promise<number> {
  console.log(`\n${title}`);
  console.log('='.repeat(title.length));
  
  options.forEach((option, index) => {
    console.log(`${index + 1}. ${option}`);
  });
  
  while (true) {
    const answer = await prompt('\nSelect an option: ');
    const selection = parseInt(answer, 10);
    
    if (selection >= 1 && selection <= options.length) {
      return selection - 1;
    }
    
    console.log('Invalid selection. Please try again.');
  }
}

/**
 * Display a message and wait for user to press Enter
 */
export async function pressEnterToContinue(): Promise<void> {
  await prompt('\nPress Enter to continue...');
}

/**
 * Clear the console
 */
export function clearConsole(): void {
  console.clear();
}

/**
 * Display a header
 */
export function displayHeader(text: string): void {
  console.log('\n' + '='.repeat(50));
  console.log(text);
  console.log('='.repeat(50) + '\n');
}

/**
 * Display an error message
 */
export function displayError(message: string): void {
  console.log(`\n❌ Error: ${message}\n`);
}

/**
 * Display a success message
 */
export function displaySuccess(message: string): void {
  console.log(`\n✅ ${message}\n`);
}