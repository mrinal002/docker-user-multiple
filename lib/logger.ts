import fs from 'fs';
import path from 'path';

const LOG_FILE_PATH = path.join(process.cwd(), 'log', 'log.txt');

/**
 * Formats the current date/time for log entries
 */
function getTimestamp(): string {
    return new Date().toISOString();
}

/**
 * Ensures the log directory exists
 */
function ensureLogDirectory(): void {
    const logDir = path.dirname(LOG_FILE_PATH);
    if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
    }
}

/**
 * Logs an error message to the log file
 * @param context - Where the error occurred (e.g., "password-reset", "login")
 * @param error - The error object or message
 * @param additionalInfo - Optional additional context information
 */
export function logError(
    context: string,
    error: unknown,
    additionalInfo?: Record<string, unknown>
): void {
    try {
        ensureLogDirectory();

        const errorMessage = error instanceof Error ? error.message : String(error);
        const errorStack = error instanceof Error ? error.stack : undefined;

        const logEntry = {
            timestamp: getTimestamp(),
            level: 'ERROR',
            context,
            message: errorMessage,
            stack: errorStack,
            additionalInfo,
        };

        const logLine = `[${logEntry.timestamp}] [${logEntry.level}] [${logEntry.context}] ${logEntry.message}${logEntry.additionalInfo ? ` | Info: ${JSON.stringify(logEntry.additionalInfo)}` : ''
            }${logEntry.stack ? `\n  Stack: ${logEntry.stack}` : ''}\n`;

        fs.appendFileSync(LOG_FILE_PATH, logLine, 'utf-8');
    } catch (logWriteError) {
        // Fallback to console if file logging fails
        console.error('Failed to write to log file:', logWriteError);
        console.error('Original error:', error);
    }
}

/**
 * Logs an info message to the log file
 * @param context - Where the log is from
 * @param message - The message to log
 * @param additionalInfo - Optional additional context information
 */
export function logInfo(
    context: string,
    message: string,
    additionalInfo?: Record<string, unknown>
): void {
    try {
        ensureLogDirectory();

        const logLine = `[${getTimestamp()}] [INFO] [${context}] ${message}${additionalInfo ? ` | Info: ${JSON.stringify(additionalInfo)}` : ''
            }\n`;

        fs.appendFileSync(LOG_FILE_PATH, logLine, 'utf-8');
    } catch (logWriteError) {
        console.error('Failed to write to log file:', logWriteError);
    }
}

/**
 * Logs a warning message to the log file
 * @param context - Where the warning is from
 * @param message - The warning message
 * @param additionalInfo - Optional additional context information
 */
export function logWarning(
    context: string,
    message: string,
    additionalInfo?: Record<string, unknown>
): void {
    try {
        ensureLogDirectory();

        const logLine = `[${getTimestamp()}] [WARNING] [${context}] ${message}${additionalInfo ? ` | Info: ${JSON.stringify(additionalInfo)}` : ''
            }\n`;

        fs.appendFileSync(LOG_FILE_PATH, logLine, 'utf-8');
    } catch (logWriteError) {
        console.error('Failed to write to log file:', logWriteError);
    }
}
