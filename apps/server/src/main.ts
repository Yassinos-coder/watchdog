import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { WinstonModule } from 'nest-winston';
import { AppModule } from './app.module';
import { configureApp } from './bootstrap/configure-app';
import { LoggerOptionsFactory } from './logging/factories/logger-options.factory';
import { MailService } from './mail/mail.service';
import { PublicUrlService } from './public-url/services/public-url.service';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
    logger: WinstonModule.createLogger(LoggerOptionsFactory.fromEnvironment()),
  });
  configureApp(app);

  const configService = app.get(ConfigService);
  const port = configService.getOrThrow<number>('port');
  await app.listen(port, '0.0.0.0');

  const { url, source } = await app.get(PublicUrlService).describe();
  const version = configService.getOrThrow<string>('updates.currentVersion');
  new Logger('Bootstrap').log({
    message: `Watchdog ${version} listening on port ${port}, public address ${url} (${source})`,
    event: 'app.started',
    version,
    node: process.version,
    port,
    publicUrl: url,
    publicUrlSource: source,
    redis: configService.get<string>('redis.url') ? 'configured' : 'not configured',
    email: (await app.get(MailService).describeTransport()) ?? 'not configured',
    trustProxy: configService.getOrThrow<number | boolean>('security.trustProxy'),
  });
}

void bootstrap();
