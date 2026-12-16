const PROVIDER_SUFFIXES = ['.up.railway.app', '.onrender.com', '.koyeb.app', '.ondigitalocean.app', '.fly.dev'];
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

export class PublicUrlUtils {
  /** True for the domains a hosting provider generates, which a custom domain always outranks. */
  static isProviderUrl(url: string): boolean {
    const hostname = new URL(url).hostname;
    return PROVIDER_SUFFIXES.some((suffix) => hostname.endsWith(suffix));
  }

  static isLocalUrl(url: string): boolean {
    return LOCAL_HOSTS.has(new URL(url).hostname);
  }

  static shouldAdopt(current: string, candidate: string): boolean {
    if (candidate === current) {
      return false;
    }
    if (PublicUrlUtils.isLocalUrl(candidate)) {
      return PublicUrlUtils.isLocalUrl(current);
    }
    if (PublicUrlUtils.isProviderUrl(candidate)) {
      return PublicUrlUtils.isLocalUrl(current) || PublicUrlUtils.isProviderUrl(current);
    }
    return true;
  }

  /**
   * The address the browser says it is on, accepted only when it is also the host that was called, so
   * a page on another site can never set it.
   */
  static sameOriginRequest(origin: string | undefined, host: string | undefined): string | null {
    if (!origin || !host) {
      return null;
    }
    const url = URL.parse(origin);
    if (!url || (url.protocol !== 'https:' && url.protocol !== 'http:')) {
      return null;
    }
    return url.host === host.toLowerCase() ? url.origin : null;
  }
}
