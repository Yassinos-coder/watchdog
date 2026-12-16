import type { SmtpSettings } from '../../alerts/interfaces/alert.interfaces';

export interface OutgoingEmail {
  to: string[];
  subject: string;
  text: string;
}

export type MailRoute = Pick<SmtpSettings, 'provider' | 'port' | 'secure'>;

/** What nodemailer and the Resend client attach to a failed send. */
export interface MailFailure {
  code?: string;
  command?: string;
  responseCode?: number;
  message: string;
}
