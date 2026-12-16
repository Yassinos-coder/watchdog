import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InstanceSettingRepository } from '../../mail/repositories/instance-setting.repository';
import { PublicUrl } from '../interfaces/public-url.interfaces';
import { PublicUrlUtils } from '../utils/public-url.utils';

const PUBLIC_URL_SETTING_KEY = 'public-url';

/**
 * The address people and SDKs use to reach this instance. Read from the database on every call, so a
 * change applies at once on every replica.
 */
@Injectable()
export class PublicUrlService {
  private readonly logger = new Logger(PublicUrlService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly settingRepository: InstanceSettingRepository,
  ) {}

  async get(): Promise<string> {
    return (await this.describe()).url;
  }

  async describe(): Promise<PublicUrl> {
    const configured = this.configService.getOrThrow<string>('appUrl');
    if (this.configService.getOrThrow<boolean>('appUrlPinned')) {
      return { url: configured, source: 'pinned' };
    }
    const detected = await this.settingRepository.get(PUBLIC_URL_SETTING_KEY);
    return detected ? { url: detected, source: 'detected' } : { url: configured, source: 'default' };
  }

  /** Takes the address a trusted browser is on, unless a better one is already known. */
  async adopt(origin: string | null): Promise<PublicUrl> {
    const current = await this.describe();
    if (!origin || current.source === 'pinned' || !PublicUrlUtils.shouldAdopt(current.url, origin)) {
      return current;
    }
    return this.store(origin, current.url);
  }

  /** An administrator's explicit choice, which may also go back to a provider domain. */
  async use(origin: string | null): Promise<PublicUrl> {
    const current = await this.describe();
    if (current.source === 'pinned') {
      throw new ConflictException(`The address is pinned to ${current.url} by APP_URL`);
    }
    if (!origin || origin === current.url) {
      return current;
    }
    return this.store(origin, current.url);
  }

  private async store(url: string, previous: string): Promise<PublicUrl> {
    await this.settingRepository.set(PUBLIC_URL_SETTING_KEY, url);
    this.logger.log({ message: `Public address changed to ${url}`, event: 'public_url.changed', url, previous });
    return { url, source: 'detected' };
  }
}
