import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RetentionPolicy } from '../../retention/interfaces/retention.interfaces';
import { InstanceView } from '../interfaces/instance.interfaces';
import { RoleValidator } from '../../auth/validators/role.validator';
import type { User } from '../../generated/prisma/client';
import { PublicUrlService } from '../../public-url/services/public-url.service';

@Injectable()
export class InstanceService {
  constructor(
    private readonly configService: ConfigService,
    private readonly publicUrl: PublicUrlService,
  ) {}

  async get(): Promise<InstanceView> {
    const { url, source } = await this.publicUrl.describe();
    return {
      version: this.configService.getOrThrow<string>('updates.currentVersion'),
      appUrl: url,
      appUrlSource: source,
      updateChecks: this.configService.getOrThrow<boolean>('updates.enabled'),
      retention: this.configService.getOrThrow<RetentionPolicy>('retention'),
      signIn: {
        google: Boolean(this.configService.get<string>('oauth.google.clientId')),
        github: Boolean(this.configService.get<string>('oauth.github.clientId')),
      },
    };
  }

  /** Records the address a browser is on. Only `force` may go back to a provider or local address. */
  async useAddress(user: User, origin: string | null, force: boolean): Promise<InstanceView> {
    RoleValidator.assertAtLeast(user.role, 'ADMIN');
    await (force ? this.publicUrl.use(origin) : this.publicUrl.adopt(origin));
    return this.get();
  }
}
