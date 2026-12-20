import { BlockList, isIP } from 'node:net';
import type { NextFunction, Request, Response } from 'express';
import { CLOUDFLARE_IPV4_RANGES, CLOUDFLARE_IPV6_RANGES } from '../constants/cloudflare-ranges.constants';

const cloudflare = new BlockList();
for (const [ranges, family] of [
  [CLOUDFLARE_IPV4_RANGES, 'ipv4'],
  [CLOUDFLARE_IPV6_RANGES, 'ipv6'],
] as const) {
  for (const range of ranges) {
    const [address, prefix] = range.split('/') as [string, string];
    cloudflare.addSubnet(address, Number(prefix), family);
  }
}

/**
 * Behind a proxied Cloudflare domain the proxy hops end at a Cloudflare address, which many visitors share,
 * so bans and rate limits would hit them together. The header is believed only from Cloudflare's own ranges.
 */
export function cloudflareClientIp(request: Request, _response: Response, next: NextFunction): void {
  const peer = (request.ip ?? '').replace(/^::ffff:/i, '');
  const family = isIP(peer);
  const visitor = request.headers['cf-connecting-ip'];
  if (family === 0 || typeof visitor !== 'string' || isIP(visitor) === 0) return next();
  if (cloudflare.check(peer, family === 4 ? 'ipv4' : 'ipv6')) {
    // `ip` is a getter on Express's request prototype.
    Object.defineProperty(request, 'ip', { value: visitor, configurable: true });
  }
  next();
}
