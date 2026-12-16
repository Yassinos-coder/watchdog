import { afterEach, describe, expect, it, vi } from 'vitest';
import { SecretCipher } from '../shared/utils/secret-cipher.utils';
import { MailService } from './mail.service';
import { ResendClient } from './services/resend.client';
import { SmtpSettingsService } from './services/smtp-settings.service';

const SECRET = 'k'.repeat(48);
const ADMIN = { role: 'ADMIN' } as never;

function config(values: Record<string, unknown> = {}) {
  const all: Record<string, unknown> = { 'security.secretKey': SECRET, 'updates.currentVersion': '1.2.3', ...values };
  return { get: (key: string) => all[key], getOrThrow: (key: string) => all[key] } as never;
}

function repository(stored?: Record<string, unknown>) {
  let payload = stored ? SecretCipher.encrypt(JSON.stringify(stored), SECRET) : null;
  return {
    get: async () => payload,
    set: async (_key: string, value: string) => void (payload = value),
    remove: async () => void (payload = null),
  } as never;
}

describe('SmtpSettingsService', () => {
  it('reads settings saved before providers existed as SMTP', async () => {
    const stored = { host: 'smtp.x.io', port: 587, secure: false, user: null, password: 'p', from: 'a@x.io' };
    const view = await new SmtpSettingsService(config(), repository(stored)).getView(ADMIN);
    expect(view.provider).toBe('smtp');
  });

  it('never reuses an SMTP password as a Resend API key', async () => {
    const stored = { host: 'smtp.x.io', port: 587, secure: false, user: 'u', password: 'p', from: 'a@x.io' };
    const service = new SmtpSettingsService(config(), repository(stored));
    await expect(service.save(ADMIN, { provider: 'resend', from: 'a@x.io' })).rejects.toThrow('API key');
  });

  it('saves a Resend key and keeps it when the field is left empty', async () => {
    const service = new SmtpSettingsService(config(), repository());
    await service.save(ADMIN, { provider: 'resend', from: 'a@x.io', password: 're_1' });
    const view = await service.save(ADMIN, { provider: 'resend', from: 'b@x.io' });
    expect(view).toMatchObject({ provider: 'resend', hasPassword: true, from: 'b@x.io' });
  });

  it('prefers RESEND_API_KEY over SMTP variables', async () => {
    const env = { 'mail.resendApiKey': 're_env', 'mail.from': 'a@x.io', 'mail.host': 'smtp.x.io' };
    const effective = await new SmtpSettingsService(config(env), repository()).getEffective();
    expect(effective).toMatchObject({ provider: 'resend', password: 're_env' });
  });
});

describe('MailService with Resend', () => {
  afterEach(() => vi.unstubAllGlobals());

  const service = () => {
    const settings = new SmtpSettingsService(config({ 'mail.resendApiKey': 're_env', 'mail.from': 'a@x.io' }), repository());
    return new MailService(settings, new ResendClient(config()));
  };

  it('posts the message to the HTTPS API with a user agent', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'e1' }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await service().sendMail(['b@y.io'], 'Hi', 'Body');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.headers).toMatchObject({ Authorization: 'Bearer re_env', 'User-Agent': 'watchdog/1.2.3' });
    expect(JSON.parse(init.body)).toEqual({ from: 'a@x.io', to: ['b@y.io'], subject: 'Hi', text: 'Body' });
  });

  it('returns what Resend said, with a next step', async () => {
    const body = JSON.stringify({ message: 'API key is invalid' });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { status: 401 })));
    await expect(service().sendMail(['b@y.io'], 'Hi', 'Body')).rejects.toThrow(/API key is invalid.*save it again/);
  });
});

describe('MailService sign-in codes', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('does not reveal the mail setup to someone who has not finished signing in', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'domain not verified' }), { status: 403 })));
    const settings = new SmtpSettingsService(config({ 'mail.resendApiKey': 're_env', 'mail.from': 'a@x.io' }), repository());
    const service = new MailService(settings, new ResendClient(config()));

    await expect(service.sendLoginCode('owner@x.io', '123456')).rejects.toThrow('could not be sent');
    await expect(service.sendLoginCode('owner@x.io', '123456')).rejects.not.toThrow(/domain|resend/i);
  });
});
