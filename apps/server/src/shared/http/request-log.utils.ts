const SENSITIVE_PARAMS = new Set(['key', 'token', 'code', 'password', 'secret', 'authorization']);
const QUIET_PATHS = ['/ingest/', '/health/'];
const REDACTED = '[redacted]';
const PLACEHOLDER_ORIGIN = 'http://placeholder.local';
// An invite token sits in the path and alone is enough to create the account.
const INVITE_TOKEN_PATH = /\/(invites?)\/(?!accept(?:\/|$))[^/]+/;
const REQUEST_ID_PATTERN = /^[\w.:-]{8,128}$/;

export class RequestLogUtils {
  static safeUrl(originalUrl: string): string {
    const url = new URL(originalUrl, PLACEHOLDER_ORIGIN);
    for (const name of [...url.searchParams.keys()]) {
      if (SENSITIVE_PARAMS.has(name.toLowerCase())) {
        url.searchParams.set(name, REDACTED);
      }
    }
    const path = url.pathname.replace(INVITE_TOKEN_PATH, `/$1/${REDACTED}`);
    return `${path}${url.search ? decodeURIComponent(url.search) : ''}`;
  }

  /** A caller-supplied id is only reused when it cannot forge or flood a log line. */
  static requestId(header: string | undefined): string | null {
    return header && REQUEST_ID_PATTERN.test(header) ? header : null;
  }

  static isQuiet(originalUrl: string): boolean {
    return QUIET_PATHS.some((path) => originalUrl.includes(path));
  }
}
