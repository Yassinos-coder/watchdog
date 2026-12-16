import { describe, expect, it } from 'vitest';
import { saveSmtpSchema } from './smtp.dto';

const smtp = { host: 'smtp.example.com', port: 587, secure: false, from: 'ops@example.com' };

describe('saveSmtpSchema', () => {
  it('requires server details for SMTP', () => {
    expect(saveSmtpSchema.safeParse(smtp).success).toBe(true);
    expect(saveSmtpSchema.safeParse({ from: 'ops@example.com' }).success).toBe(false);
    expect(saveSmtpSchema.safeParse({ ...smtp, host: '' }).success).toBe(false);
  });

  it('needs only a sender for Resend', () => {
    expect(saveSmtpSchema.safeParse({ provider: 'resend', from: 'ops@example.com' }).success).toBe(true);
  });

  it('rejects unknown keys', () => {
    expect(saveSmtpSchema.safeParse({ ...smtp, admin: true }).success).toBe(false);
  });
});
