import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp } from './support/create-test-app';
import { resetDatabase, signInOwner, type OwnerSession } from './support/test-helpers';

// Plain http: the test agent talks http and would drop the secure cookies an https address turns on.
const PROVIDER_URL = 'http://watchdog-production.up.railway.app';
const CUSTOM_HOST = 'errors.example.com';
const CUSTOM_URL = `http://${CUSTOM_HOST}`;

describe('public address', () => {
  const pinnedUrl = process.env.APP_URL;
  let app: INestApplication;
  let owner: OwnerSession;

  beforeAll(async () => {
    process.env.APP_URL = PROVIDER_URL;
    app = await createTestApp();
    await resetDatabase(app);
    owner = await signInOwner(app);
  });

  afterAll(async () => {
    await app.close();
    process.env.APP_URL = pinnedUrl;
  });

  const address = async () => (await owner.agent.get('/api/settings/instance').expect(200)).body;

  const detect = (origin: string, host: string, force = false) =>
    owner.agent.post('/api/settings/instance/address').set('Origin', origin).set('Host', host).send({ force });

  it('starts on the hosting provider address', async () => {
    expect(await address()).toMatchObject({ appUrl: PROVIDER_URL, appUrlSource: 'default' });
  });

  it('lets a browser load the dashboard over plain http', async () => {
    const response = await owner.agent.get('/api/health/live').expect(200);

    expect(response.headers['content-security-policy']).not.toContain('upgrade-insecure-requests');
  });

  it('follows the custom domain an administrator opens, in links and keys', async () => {
    await detect(CUSTOM_URL, CUSTOM_HOST).expect(200);

    expect(await address()).toMatchObject({ appUrl: CUSTOM_URL, appUrlSource: 'detected' });
    const project = await owner.agent.post('/api/projects').send({ name: 'Shop' }).expect(201);
    expect(project.body.keys[0].dsn).toContain(`@${CUSTOM_HOST}/`);
  });

  it('keeps the custom domain when the provider address is opened again', async () => {
    const provider = new URL(PROVIDER_URL);
    await detect(provider.origin, provider.host).expect(200);

    expect((await address()).appUrl).toBe(CUSTOM_URL);
  });

  it('ignores an origin that does not match the host the request reached', async () => {
    await detect('http://attacker.example.net', CUSTOM_HOST).expect(200);

    expect((await address()).appUrl).toBe(CUSTOM_URL);
  });

  it('goes back to the provider address only when asked to', async () => {
    const provider = new URL(PROVIDER_URL);
    await detect(provider.origin, provider.host, true).expect(200);

    expect((await address()).appUrl).toBe(PROVIDER_URL);
  });
});
