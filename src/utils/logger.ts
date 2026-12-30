/**
 * Production-safe logging utility
 * Provides console logging in development and silent operation in production
 *
 * @module logger
 * @example
 * import { logger, perfLogger } from '@/utils/logger';
 *
 * logger.log('Debug message');
 * const start = perfLogger.start('operation');
 * // ... operation
 * perfLogger.end('operation', start);
 */

const IS_DEVELOPMENT = import.meta.env.DEV;

/**
 * Type-safe logger interface
 */
interface Logger {
  log: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  info: (...args: unknown[]) => void;
  debug: (...args: unknown[]) => void;
  time: (label: string) => void;
  timeEnd: (label: string) => void;
  group: (label: string) => void;
  groupEnd: () => void;
  table: (data: unknown) => void;
  assert: (condition: boolean, ...args: unknown[]) => void;
}

/**
 * Performance logger interface
 */
interface PerfLogger {
  start: (label: string) => number;
  end: (label: string, startTime: number, threshold?: number) => void;
  measure: <T>(label: string, fn: () => T) => T;
  measureAsync: <T>(label: string, fn: () => Promise<T>) => Promise<T>;
}

/**
 * Main logger instance
 * Only outputs in development mode, completely silent in production
 */
export const logger: Logger = {
  /**
   * Log general information
   */
  log(...args: unknown[]): void {
    if (IS_DEVELOPMENT) {
      console.log(...args);
    }
  },

  /**
   * Log errors
   */
  error(...args: unknown[]): void {
    if (IS_DEVELOPMENT) {
      console.error(...args);
    }
  },

  /**
   * Log warnings
   */
  warn(...args: unknown[]): void {
    if (IS_DEVELOPMENT) {
      console.warn(...args);
    }
  },

  /**
   * Log informational messages
   */
  info(...args: unknown[]): void {
    if (IS_DEVELOPMENT) {
      console.info(...args);
    }
  },

  /**
   * Log debug messages
   */
  debug(...args: unknown[]): void {
    if (IS_DEVELOPMENT) {
      console.debug(...args);
    }
  },

  /**
   * Start a timer
   */
  time(label: string): void {
    if (IS_DEVELOPMENT) {
      console.time(label);
    }
  },

  /**
   * End a timer
   */
  timeEnd(label: string): void {
    if (IS_DEVELOPMENT) {
      console.timeEnd(label);
    }
  },

  /**
   * Start a collapsed group
   */
  group(label: string): void {
    if (IS_DEVELOPMENT) {
      console.group(label);
    }
  },

  /**
   * End the current group
   */
  groupEnd(): void {
    if (IS_DEVELOPMENT) {
      console.groupEnd();
    }
  },

  /**
   * Display data in a table format
   */
  table(data: unknown): void {
    if (IS_DEVELOPMENT) {
      console.table(data);
    }
  },

  /**
   * Assert a condition and log if false
   */
  assert(condition: boolean, ...args: unknown[]): void {
    if (IS_DEVELOPMENT) {
      console.assert(condition, ...args);
    }
  },
};

/**
 * Performance monitoring logger
 * Provides timing utilities with threshold-based warnings
 */
export const perfLogger: PerfLogger = {
  /**
   * Start performance measurement
   * @param label - Label for the measurement
   * @returns Start timestamp in milliseconds
   */
  start(label: string): number {
    if (IS_DEVELOPMENT) {
      console.time(label);
    }
    return performance.now();
  },

  /**
   * End performance measurement and warn if threshold exceeded
   * @param label - Label for the measurement (must match start label)
   * @param startTime - Timestamp from perfLogger.start()
   * @param threshold - Warning threshold in milliseconds (default: 100)
   */
  end(label: string, startTime: number, threshold = 100): void {
    const duration = performance.now() - startTime;

    if (IS_DEVELOPMENT) {
      console.timeEnd(label);

      if (duration > threshold) {
        console.warn(
          `⚠️ Performance Warning: "${label}" took ${duration.toFixed(2)}ms (threshold: ${threshold}ms)`
        );
      }
    }
  },

  /**
   * Measure synchronous function execution time
   * @param label - Label for the measurement
   * @param fn - Function to measure
   * @returns Function result
   */
  measure<T>(label: string, fn: () => T): T {
    const startTime = this.start(label);
    try {
      return fn();
    } finally {
      this.end(label, startTime);
    }
  },

  /**
   * Measure asynchronous function execution time
   * @param label - Label for the measurement
   * @param fn - Async function to measure
   * @returns Promise with function result
   */
  async measureAsync<T>(label: string, fn: () => Promise<T>): Promise<T> {
    const startTime = this.start(label);
    try {
      return await fn();
    } finally {
      this.end(label, startTime);
    }
  },
};

/**
 * No-op logger for production use (if needed for testing)
 * @internal
 */
export const noopLogger: Logger = {
  log: () => {},
  error: () => {},
  warn: () => {},
  info: () => {},
  debug: () => {},
  time: () => {},
  timeEnd: () => {},
  group: () => {},
  groupEnd: () => {},
  table: () => {},
  assert: () => {},
};

// Default export for convenience
export default logger;
