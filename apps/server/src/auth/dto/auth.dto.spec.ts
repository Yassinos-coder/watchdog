import { describe, expect, it } from 'vitest';
import { loginSchema } from './auth.dto';

describe('loginSchema', () => {
  it('normalizes the email before checking it', () => {
    expect(loginSchema.parse({ email: '  Owner@Example.COM ', password: 'x' }).email).toBe('owner@example.com');
  });

  it('keeps addresses that existing accounts may already use', () => {
    for (const email of ['first.o\'neil+tag@example.co.uk', 'a!b#c@example.com', 'josé@example.com']) {
      expect(loginSchema.safeParse({ email, password: 'x' }).success, email).toBe(true);
    }
  });

  it('rejects an address without a domain', () => {
    expect(loginSchema.safeParse({ email: 'owner@localhost', password: 'x' }).success).toBe(false);
  });
});
