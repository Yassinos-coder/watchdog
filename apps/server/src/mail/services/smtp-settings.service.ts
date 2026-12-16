import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SMTP_SETTING_KEY } from '../../alerts/constants/alert.constants';
import { SmtpSettings, SmtpSettingsView } from '../../alerts/interfaces/alert.interfaces';
import { RoleValidator } from '../../auth/validators/role.validator';
import type { User } from '../../generated/prisma/client';
import { SecretCipher } from '../../shared/utils/secret-cipher.utils';
import { RESEND_SERVER } from '../constants/mail.constants';
import { SaveSmtpDto } from '../dto/smtp.dto';
import { InstanceSettingRepository } from '../repositories/instance-setting.repository';

@Injectable()
export class SmtpSettingsService {
  private readonly logger = new Logger(SmtpSettingsService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly settingRepository: InstanceSettingRepository,
  ) {}

  async getEffective(): Promise<SmtpSettings | null> {
    return (await this.readStored()) ?? this.fromEnvironment();
  }

  async getView(user: User): Promise<SmtpSettingsView> {
    RoleValidator.assertAtLeast(user.role, 'ADMIN');
    const stored = await this.readStored();
    const effective = stored ?? this.fromEnvironment();
    if (!effective) {
      return {
        configured: false,
        source: 'none',
        provider: 'smtp',
        host: null,
        port: null,
        secure: null,
        user: null,
        from: null,
        hasPassword: false,
      };
    }
    return {
      configured: true,
      source: stored ? 'database' : 'environment',
      provider: effective.provider,
      host: effective.host,
      port: effective.port,
      secure: effective.secure,
      user: effective.user,
      from: effective.from,
      hasPassword: Boolean(effective.password),
    };
  }

  async save(user: User, dto: SaveSmtpDto): Promise<SmtpSettingsView> {
    RoleValidator.assertAtLeast(user.role, 'ADMIN');
    const existing = await this.readStored();
    const provider = dto.provider ?? 'smtp';
    // A secret saved for one provider must never be sent to the other.
    const kept = existing?.provider === provider ? existing.password : null;
    const password = dto.password || kept;
    if (provider === 'resend' && !password) {
      throw new BadRequestException('Enter your Resend API key');
    }
    const server =
      provider === 'resend'
        ? { ...RESEND_SERVER, user: null }
        : { host: dto.host!.trim(), port: dto.port!, secure: dto.secure!, user: dto.user?.trim() || null };
    const settings: SmtpSettings = { provider, ...server, password, from: dto.from.trim() };
    await this.settingRepository.set(SMTP_SETTING_KEY, this.encrypt(JSON.stringify(settings)));
    this.logger.log({
      message: `Email settings saved: ${provider} ${settings.host}:${settings.port}`,
      event: 'mail.settings.saved',
      provider,
      host: settings.host,
      port: settings.port,
      secure: settings.secure,
    });
    return this.getView(user);
  }

  async clear(user: User): Promise<SmtpSettingsView> {
    RoleValidator.assertAtLeast(user.role, 'ADMIN');
    await this.settingRepository.remove(SMTP_SETTING_KEY);
    return this.getView(user);
  }

  private async readStored(): Promise<SmtpSettings | null> {
    const payload = await this.settingRepository.get(SMTP_SETTING_KEY);
    if (!payload) {
      return null;
    }
    const stored = JSON.parse(SecretCipher.decrypt(payload, this.secretKey())) as SmtpSettings;
    return { ...stored, provider: stored.provider ?? 'smtp' };
  }

  private fromEnvironment(): SmtpSettings | null {
    const host = this.configService.get<string | undefined>('mail.host');
    const from = this.configService.get<string | undefined>('mail.from');
    const resendApiKey = this.configService.get<string | undefined>('mail.resendApiKey');
    if (resendApiKey && from) {
      return { provider: 'resend', ...RESEND_SERVER, user: null, password: resendApiKey, from };
    }
    if (!host || !from) {
      return null;
    }
    return {
      provider: 'smtp',
      host,
      port: this.configService.getOrThrow<number>('mail.port'),
      secure: this.configService.getOrThrow<boolean>('mail.secure'),
      user: this.configService.get<string | undefined>('mail.user') ?? null,
      password: this.configService.get<string | undefined>('mail.password') ?? null,
      from,
    };
  }

  private encrypt(value: string): string {
    return SecretCipher.encrypt(value, this.secretKey());
  }

  private secretKey(): string {
    return this.configService.getOrThrow<string>('security.secretKey');
  }
}
