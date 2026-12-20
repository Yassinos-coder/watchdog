import { INestApplication, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import { json, urlencoded } from 'express';
import type { Express } from 'express';
import helmet from 'helmet';
import { CorsOptionsFactory } from '../config/factories/cors-options.factory';
import { INGEST_BODY_LIMIT } from '../ingest/constants/ingest.constants';
import { cloudflareClientIp } from '../shared/http/cloudflare-client-ip.middleware';
import { noStore } from '../shared/http/no-store.middleware';
import { requestLogger } from '../shared/http/request-logger.middleware';

export function configureApp(app: INestApplication): void {
  const configService = app.get(ConfigService);
  const apiPrefix = configService.getOrThrow<string>('apiPrefix');
  const express = app.getHttpAdapter().getInstance() as Express;

  express.disable('x-powered-by');
  express.set('trust proxy', configService.getOrThrow<number | boolean>('security.trustProxy'));

  app.use(cloudflareClientIp);
  app.use(requestLogger);
  app.use(json({ limit: INGEST_BODY_LIMIT, type: ['application/json', 'text/plain'] }));
  app.use(urlencoded({ extended: true }));
  // Browsers would otherwise rewrite every asset request to HTTPS and leave a plain HTTP install blank.
  const secure = configService.getOrThrow<boolean>('security.secureCookies');
  app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: secure ? [] : null } } }));
  app.use(cookieParser());
  app.use(`/${apiPrefix}`, noStore);
  app.setGlobalPrefix(apiPrefix);
  // Each @Body/@Query carries its Zod schema; the pipe skips parameters without one.
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.enableCors(
    CorsOptionsFactory.create(configService.getOrThrow<string[]>('corsOrigins'), apiPrefix),
  );
  app.enableShutdownHooks();
}
