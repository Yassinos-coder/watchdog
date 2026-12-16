import { BadRequestException } from '@nestjs/common';
import { AppUrlMismatch } from '../interfaces/auth.interfaces';

type HostMismatch = Omit<AppUrlMismatch, 'pinned'>;

export class AppHostValidator {
  static findMismatch(requestOrigin: string, appUrl: string): HostMismatch | null {
    const requested = AppHostValidator.parse(requestOrigin);
    const configured = AppHostValidator.parse(appUrl);
    if (!requested || !configured) {
      return null;
    }
    if (requested.hostname === configured.hostname) {
      return null;
    }
    return { host: requested.host, configuredUrl: configured.origin, expectedUrl: requested.origin };
  }

  static assertMatches(requestOrigin: string, appUrl: string, pinned: boolean): void {
    const mismatch = AppHostValidator.findMismatch(requestOrigin, appUrl);
    if (!mismatch) {
      return;
    }
    throw new BadRequestException(
      `Passkeys are bound to ${new URL(mismatch.configuredUrl).hostname}, but Watchdog is open on ${mismatch.host}. ${AppHostValidator.fix(mismatch, pinned)}`,
    );
  }

  static describe(mismatch: HostMismatch, pinned: boolean): string {
    return `Watchdog is open on ${mismatch.host} but its address is ${mismatch.configuredUrl}. ${AppHostValidator.fix(mismatch, pinned)}`;
  }

  private static fix(mismatch: HostMismatch, pinned: boolean): string {
    return pinned
      ? `Set APP_URL to ${mismatch.expectedUrl}, redeploy, then try again.`
      : `An administrator can switch the address to ${mismatch.expectedUrl} under Settings, General.`;
  }

  private static parse(value: string): URL | null {
    try {
      return new URL(value);
    } catch {
      return null;
    }
  }
}
