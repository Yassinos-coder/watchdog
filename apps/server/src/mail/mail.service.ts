import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { createTransport } from 'nodemailer';
import type { SmtpSettings } from '../alerts/interfaces/alert.interfaces';
import { CONNECTION_TIMEOUT_MS } from './constants/mail.constants';
import type { OutgoingEmail } from './interfaces/mail.interfaces';
import { ResendClient } from './services/resend.client';
import { SmtpSettingsService } from './services/smtp-settings.service';
import { MailErrorUtils } from './utils/mail-error.utils';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    private readonly smtpSettings: SmtpSettingsService,
    private readonly resendClient: ResendClient,
  ) {}

  async isConfigured(): Promise<boolean> {
    return (await this.smtpSettings.getEffective()) !== null;
  }

  /** How mail leaves this instance, for logs. Null when email is not set up. */
  async describeTransport(): Promise<string | null> {
    const settings = await this.smtpSettings.getEffective();
    return settings ? `${settings.provider} ${settings.host}:${settings.port}` : null;
  }

  async sendLoginCode(to: string, code: string): Promise<void> {
    try {
      await this.sendMail(
        [to],
        'Your Watchdog sign-in code',
        `Your Watchdog sign-in code is ${code}. It expires in 10 minutes. If you did not try to sign in, change your password.`,
      );
    } catch {
      // The reader has only passed the password step; the failure details are already logged.
      throw new ServiceUnavailableException(
        'The sign-in code could not be sent. Use another method or ask an administrator to check the email settings.',
      );
    }
  }

  async sendMail(to: string[], subject: string, text: string): Promise<void> {
    const settings = await this.smtpSettings.getEffective();
    if (!settings) {
      throw new ServiceUnavailableException('Email is not configured on this instance');
    }
    const { provider, host, port, secure } = settings;
    const route = {
      provider,
      host,
      port,
      secure,
      recipients: to.length,
      recipientDomains: MailErrorUtils.recipientDomains(to),
    };
    const startedAt = Date.now();
    this.logger.log({ message: `Sending email through ${host}:${port}`, event: 'mail.send.started', ...route });
    try {
      await this.deliver(settings, { to, subject, text });
    } catch (error) {
      const { message: detail, code, command, responseCode } = MailErrorUtils.describe(error);
      const hint = MailErrorUtils.hint(error, settings);
      const durationMs = Date.now() - startedAt;
      this.logger.error({
        message: `Email failed after ${durationMs}ms: ${detail}`,
        event: 'mail.send.failed',
        ...route,
        durationMs,
        code,
        command,
        responseCode,
        hint,
      });
      throw new ServiceUnavailableException(`Could not send email: ${[detail, hint].filter(Boolean).join('. ')}`);
    }
    this.logger.log({
      message: `Email accepted by ${host}`,
      event: 'mail.send.succeeded',
      ...route,
      durationMs: Date.now() - startedAt,
    });
  }

  private async deliver(settings: SmtpSettings, email: OutgoingEmail): Promise<void> {
    if (settings.provider === 'resend') {
      return this.resendClient.send(settings.password ?? '', settings.from, email);
    }
    const transporter = createTransport({
      host: settings.host,
      port: settings.port,
      secure: settings.secure,
      auth: settings.user && settings.password ? { user: settings.user, pass: settings.password } : undefined,
      connectionTimeout: CONNECTION_TIMEOUT_MS,
      greetingTimeout: CONNECTION_TIMEOUT_MS,
      socketTimeout: CONNECTION_TIMEOUT_MS,
    });
    try {
      await transporter.sendMail({ from: settings.from, ...email });
    } finally {
      transporter.close();
    }
  }
}
