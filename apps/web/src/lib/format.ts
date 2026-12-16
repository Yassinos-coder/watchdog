import { formatDistanceToNowStrict, format } from 'date-fns';

const ABSOLUTE_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

export class Format {
  /** "3 hours ago" for a week, then the date: "214 days ago" tells a reader nothing. */
  static relativeTime(value: string | Date): string {
    const date = new Date(value);
    const now = new Date();
    if (now.getTime() - date.getTime() < ABSOLUTE_AFTER_MS) {
      return `${formatDistanceToNowStrict(date)} ago`;
    }
    return format(date, date.getFullYear() === now.getFullYear() ? 'MMM d' : 'MMM d, yyyy');
  }

  static count(value: number, noun: string): string {
    return `${Format.number(value)} ${noun}${value === 1 ? '' : 's'}`;
  }

  static bytes(value: number): string {
    if (value < 1024) {
      return `${value} B`;
    }
    if (value < 1024 * 1024) {
      return `${Math.round(value / 1024)} kB`;
    }
    return `${(value / 1024 / 1024).toFixed(1)} MB`;
  }

  static timeUntil(value: string | Date): string {
    return `in ${formatDistanceToNowStrict(new Date(value))}`;
  }

  static dateTime(value: string | Date): string {
    return format(new Date(value), 'MMM d, yyyy HH:mm:ss');
  }

  static shortDate(value: string | Date): string {
    return format(new Date(value), 'MMM d');
  }

  static hour(value: string | Date): string {
    return format(new Date(value), 'HH:mm');
  }

  static number(value: number): string {
    return new Intl.NumberFormat('en', { notation: value >= 10_000 ? 'compact' : 'standard' }).format(value);
  }
}
