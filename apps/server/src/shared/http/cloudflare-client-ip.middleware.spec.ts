import type { Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { cloudflareClientIp } from './cloudflare-client-ip.middleware';

const seenAddress = (ip: string, header?: string): string | undefined => {
  const request = { ip, headers: header === undefined ? {} : { 'cf-connecting-ip': header } } as unknown as Request;
  const next = vi.fn();
  cloudflareClientIp(request, {} as Response, next);
  expect(next).toHaveBeenCalledOnce();
  return request.ip;
};

describe('cloudflareClientIp', () => {
  it('uses the visitor address when the request came from Cloudflare', () => {
    expect(seenAddress('172.68.103.73', '196.0.2.7')).toBe('196.0.2.7');
    expect(seenAddress('::ffff:188.114.111.237', '2001:db8::1')).toBe('2001:db8::1');
    expect(seenAddress('2606:4700::1', '196.0.2.7')).toBe('196.0.2.7');
  });

  it('ignores the header from anyone else, who could write it themselves', () => {
    expect(seenAddress('203.0.113.9', '196.0.2.7')).toBe('203.0.113.9');
  });

  it('keeps the Cloudflare address when the header is missing or is not an address', () => {
    expect(seenAddress('172.68.103.73')).toBe('172.68.103.73');
    expect(seenAddress('172.68.103.73', 'sign-in:spoof')).toBe('172.68.103.73');
  });
});
