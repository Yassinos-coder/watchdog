import type { MailFailure, MailRoute } from '../interfaces/mail.interfaces';

const UNREACHABLE_CODES = new Set(['ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'ECONNREFUSED', 'ECONNRESET']);
const TLS_MISMATCH = /wrong version number|ssl3_get_record|packet length too long|greeting never received/i;

export class MailErrorUtils {
  static describe(error: unknown): MailFailure {
    if (!(error instanceof Error)) {
      return { message: String(error) };
    }
    const { code, command, responseCode } = error as Partial<MailFailure> & Error;
    return { message: error.message, code, command, responseCode };
  }

  /** The likely cause and the next thing to try, in words an administrator can act on. */
  static hint(error: unknown, route: MailRoute): string | null {
    const { code, responseCode, message } = MailErrorUtils.describe(error);
    if (route.provider === 'resend') {
      return MailErrorUtils.resendHint(responseCode);
    }
    if (TLS_MISMATCH.test(message)) {
      return route.secure
        ? 'Turn off "TLS from the start": this port expects STARTTLS (usually 587).'
        : 'Turn on "TLS from the start": this port expects TLS immediately (usually 465).';
    }
    if (code === 'EAUTH' || responseCode === 535) {
      return 'The mail server rejected the username or password. Many providers need an app password or API key here.';
    }
    if (code === 'EDNS' || /ENOTFOUND|EAI_AGAIN/.test(message)) {
      return 'The host name could not be resolved. Check the spelling of the host.';
    }
    if (code === 'EENVELOPE') {
      return 'The server refused the sender or recipient. Check that the From address belongs to a verified domain.';
    }
    if (code && UNREACHABLE_CODES.has(code)) {
      return 'The server could not be reached. Check the host and port. Many hosts block outbound SMTP (Railway allows it on Pro and above only): switch the provider to Resend, which sends over HTTPS.';
    }
    return null;
  }

  /** Domains only, so logs never hold a person's address. */
  static recipientDomains(recipients: string[]): string[] {
    const domains = recipients.map((recipient) => recipient.replace(/>\s*$/, '').split('@').pop() ?? '');
    return [...new Set(domains.filter(Boolean))];
  }

  private static resendHint(status: number | undefined): string | null {
    if (status === 401) {
      return 'Resend rejected the API key. Create a new key with sending access and save it again.';
    }
    if (status === 403 || status === 422) {
      return 'Resend refused the message. Check that the From address uses a domain verified in your Resend account.';
    }
    if (status === 429) {
      return 'Resend is rate limiting this account. Try again in a moment.';
    }
    return null;
  }
}
