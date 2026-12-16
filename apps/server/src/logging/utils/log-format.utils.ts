import type { LogEntry } from '../interfaces/log.interfaces';

const STARTUP_CONTEXTS = new Set(['InstanceLoader', 'RouterExplorer', 'RoutesResolver', 'NestFactory']);

export class LogFormatUtils {
  /** Module and route wiring lines bury the messages that matter in a deploy log. */
  static isStartupNoise(entry: LogEntry): boolean {
    return entry.level === 'info' && typeof entry.context === 'string' && STARTUP_CONTEXTS.has(entry.context);
  }

  /** Log viewers index one string per field, and Nest hands stacks over as an array. */
  static flattenStack<T extends LogEntry>(entry: T): T {
    if (!Array.isArray(entry.stack)) {
      return entry;
    }
    const stack = entry.stack.filter(Boolean).join('\n');
    if (!stack) {
      delete entry.stack;
      return entry;
    }
    entry.stack = stack;
    return entry;
  }
}
