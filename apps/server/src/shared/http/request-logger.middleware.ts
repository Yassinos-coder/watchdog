import { randomUUID } from 'node:crypto';
import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import type { AuthContext } from '../../auth/interfaces/auth.interfaces';
import { RequestLogUtils } from './request-log.utils';

const NANOSECONDS_PER_MILLISECOND = 1_000_000n;
const SERVER_ERROR_STATUS = 500;
const CLIENT_ERROR_STATUS = 400;

const logger = new Logger('HTTP');

export const requestLogger = (request: Request, response: Response, next: NextFunction): void => {
  const startedAt = process.hrtime.bigint();
  // Railway and other proxies send their own id; reusing it lines app logs up with edge logs.
  const requestId = RequestLogUtils.requestId(request.get('x-railway-request-id') ?? request.get('x-request-id')) ?? randomUUID();
  response.setHeader('X-Request-Id', requestId);

  response.on('finish', () => {
    const durationMs = Number((process.hrtime.bigint() - startedAt) / NANOSECONDS_PER_MILLISECOND);
    const path = RequestLogUtils.safeUrl(request.originalUrl);
    const entry = {
      message: `${request.method} ${path} ${response.statusCode} ${durationMs}ms`,
      event: 'http.request',
      method: request.method,
      path,
      status: response.statusCode,
      durationMs,
      requestId,
      userId: (request as Request & { auth?: AuthContext }).auth?.user.id,
    };

    if (response.statusCode >= SERVER_ERROR_STATUS) {
      logger.error(entry);
      return;
    }
    if (response.statusCode >= CLIENT_ERROR_STATUS) {
      logger.warn(entry);
      return;
    }
    if (RequestLogUtils.isQuiet(request.originalUrl)) {
      logger.debug(entry);
      return;
    }
    logger.log(entry);
  });

  next();
};
