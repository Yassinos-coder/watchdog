import { describe, expect, it } from 'vitest';
import { MailErrorUtils } from './mail-error.utils';

const smtp = { provider: 'smtp' as const, port: 587, secure: false };

function failure(fields: Record<string, unknown>): Error {
  return Object.assign(new Error(String(fields.message ?? 'boom')), fields);
}

describe('MailErrorUtils.hint', () => {
  it('points at blocked outbound SMTP when the connection never opens', () => {
    for (const code of ['ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'ECONNREFUSED']) {
      const hint = MailErrorUtils.hint(failure({ code, command: 'CONN', message: 'Connection timeout' }), smtp);
      expect(hint).toContain('Resend');
    }
  });

  it('explains a rejected login', () => {
    expect(MailErrorUtils.hint(failure({ code: 'EAUTH', responseCode: 535 }), smtp)).toContain('username');
  });

  it('spots the TLS setting that does not match the port', () => {
    const error = failure({ code: 'ESOCKET', message: 'SSL routines:ssl3_get_record:wrong version number' });
    expect(MailErrorUtils.hint(error, { ...smtp, secure: true })).toContain('Turn off');
  });

  it('explains an unknown host', () => {
    expect(MailErrorUtils.hint(failure({ code: 'EDNS' }), smtp)).toContain('host name');
  });

  it('explains a refused sender or recipient', () => {
    expect(MailErrorUtils.hint(failure({ code: 'EENVELOPE' }), smtp)).toContain('From address');
  });

  it('points at the API key when Resend rejects it', () => {
    const error = failure({ responseCode: 401 });
    expect(MailErrorUtils.hint(error, { provider: 'resend', port: 443, secure: true })).toContain('API key');
  });

  it('has no hint for an unknown failure', () => {
    expect(MailErrorUtils.hint(failure({ code: 'WHATEVER' }), smtp)).toBeNull();
  });
});

describe('MailErrorUtils.recipientDomains', () => {
  it('keeps the domains and drops the mailbox names', () => {
    expect(MailErrorUtils.recipientDomains(['a@x.io', 'b@x.io', 'Name <c@y.dev>'])).toEqual(['x.io', 'y.dev']);
  });
});
