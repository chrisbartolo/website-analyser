import ora, { Ora } from 'ora';
import chalk from 'chalk';

export function createSpinner(text: string): Ora {
  return ora({
    text,
    color: 'cyan',
  }).start();
}

export function logError(message: string): void {
  console.error(chalk.red(`Error: ${message}`));
}

export function logSuccess(message: string): void {
  console.log(chalk.green(message));
}

export function logInfo(message: string): void {
  console.log(chalk.gray(message));
}
