import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { PublicUrlUtils } from '../../public-url/utils/public-url.utils';

/** The same-origin `Origin` header, or null when there is none to trust. */
export const BrowserOrigin = createParamDecorator((_data: unknown, context: ExecutionContext): string | null => {
  const request = context.switchToHttp().getRequest<Request>();
  return PublicUrlUtils.sameOriginRequest(request.get('origin'), request.host);
});
