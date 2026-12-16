import { Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { RateLimit } from 'nestjs-shield';
import { AllowMfaSetup, AllowPendingMfa, Public } from '../decorators/access.decorators';
import { BrowserOrigin } from '../decorators/browser-origin.decorator';
import { CurrentAuth, OptionalAuth } from '../decorators/current-auth.decorator';
import { loginSchema, type LoginDto, setupSchema, type SetupDto } from '../dto/auth.dto';
import {
  AuthContext,
  AuthResponse,
  AuthStatus,
  AuthUserView,
} from '../interfaces/auth.interfaces';
import { AuthUserMapper } from '../mappers/auth-user.mapper';
import { SessionMetaMapper } from '../mappers/session-meta.mapper';
import { AuthService } from '../services/auth.service';
import { SessionService } from '../services/session.service';
import { PublicUrlService } from '../../public-url/services/public-url.service';
import { RateLimitUtils } from '../../shared/http/rate-limit.utils';

const AUTH_LIMIT = RateLimitUtils.perMinute('sign-in', 20);

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionService: SessionService,
    private readonly publicUrl: PublicUrlService,
  ) {}

  @Public()
  @Get('status')
  getStatus(): Promise<AuthStatus> {
    return this.authService.getStatus();
  }

  @Public()
  @Get('session')
  getSession(@OptionalAuth() auth: AuthContext | undefined): AuthResponse {
    return this.authService.getSession(auth);
  }

  @AllowMfaSetup()
  @Get('me')
  getMe(@CurrentAuth() auth: AuthContext): AuthUserView {
    return AuthUserMapper.toView(auth.user);
  }

  @Public()
  @RateLimit(AUTH_LIMIT)
  @Post('setup')
  async setup(
    @Body({ schema: setupSchema }) dto: SetupDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @BrowserOrigin() origin: string | null,
  ): Promise<AuthResponse> {
    const outcome = await this.authService.setup(dto, SessionMetaMapper.fromRequest(request));
    await this.publicUrl.adopt(origin);
    this.sessionService.attach(response, outcome.session);
    return outcome.body;
  }

  @Public()
  @RateLimit(AUTH_LIMIT)
  @HttpCode(200)
  @Post('login')
  async login(
    @Body({ schema: loginSchema }) dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResponse> {
    const outcome = await this.authService.login(dto, SessionMetaMapper.fromRequest(request));
    this.sessionService.attach(response, outcome.session);
    return outcome.body;
  }

  @AllowPendingMfa()
  @AllowMfaSetup()
  @HttpCode(204)
  @Post('logout')
  async logout(
    @CurrentAuth() auth: AuthContext,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.authService.logout(auth.session.id);
    this.sessionService.clear(response);
  }
}
