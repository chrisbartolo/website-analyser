import ora from 'ora';
import chalk from 'chalk';
export function createSpinner(text) {
    return ora({
        text,
        color: 'cyan',
    }).start();
}
export function logError(message) {
    console.error(chalk.red(`Error: ${message}`));
}
export function logSuccess(message) {
    console.log(chalk.green(message));
}
export function logInfo(message) {
    console.log(chalk.gray(message));
}
//# sourceMappingURL=logger.js.map