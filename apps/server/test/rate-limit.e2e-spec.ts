import { vi } from 'vitest';

// The limits are read while the app module is imported, so this has to run before the imports.
vi.hoisted(() => {
  process.env.SHIELD_ENABLED = 'true';
  delete process.env.SHIELD_LIMIT;
});

import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp } from './support/create-test-app';

const SIGN_IN_ATTEMPTS = 20;

describe('rate limits', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  const read = () => request(app.getHttpServer()).get('/api/auth/session');
  const signIn = () =>
    request(app.getHttpServer()).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'wrong' });

  it('lets a busy dashboard make more than sixty requests a minute', async () => {
    for (let index = 0; index < 100; index += 1) {
      await read().expect(200);
    }
  });

  it('keeps sign-in attempts limited however much other traffic the address sends', async () => {
    for (let index = 0; index < SIGN_IN_ATTEMPTS; index += 1) {
      await signIn().expect(401);
    }
    await signIn().expect(429);

    for (let index = 0; index < 50; index += 1) {
      await read().expect(200);
    }
    await signIn().expect(429);
  });
});
