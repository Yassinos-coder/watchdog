import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CONNECTION_TIMEOUT_MS, RESEND_API_URL } from '../constants/mail.constants';
import type { OutgoingEmail } from '../interfaces/mail.interfaces';

@Injectable()
export class ResendClient {
  constructor(private readonly configService: ConfigService) {}

  async send(apiKey: string, from: string, email: OutgoingEmail): Promise<void> {
    const response = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        // Resend rejects requests without a user agent.
        'User-Agent': `watchdog/${this.configService.getOrThrow<string>('updates.currentVersion')}`,
      },
      body: JSON.stringify({ from, ...email }),
      signal: AbortSignal.timeout(CONNECTION_TIMEOUT_MS),
    });
    if (response.ok) {
      return;
    }
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw Object.assign(new Error(body?.message ?? `Resend answered ${response.status}`), {
      responseCode: response.status,
    });
  }
}
