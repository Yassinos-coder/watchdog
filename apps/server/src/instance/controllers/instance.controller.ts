import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { BrowserOrigin } from '../../auth/decorators/browser-origin.decorator';
import { CurrentAuth } from '../../auth/decorators/current-auth.decorator';
import type { AuthContext } from '../../auth/interfaces/auth.interfaces';
import { useAddressSchema, type UseAddressDto } from '../dto/instance.dto';
import { InstanceView } from '../interfaces/instance.interfaces';
import { InstanceService } from '../services/instance.service';

@Controller('settings/instance')
export class InstanceController {
  constructor(private readonly instanceService: InstanceService) {}

  @Get()
  get(): Promise<InstanceView> {
    return this.instanceService.get();
  }

  @HttpCode(200)
  @Post('address')
  useAddress(
    @CurrentAuth() auth: AuthContext,
    @BrowserOrigin() origin: string | null,
    @Body({ schema: useAddressSchema }) dto: UseAddressDto,
  ): Promise<InstanceView> {
    return this.instanceService.useAddress(auth.user, origin, dto.force ?? false);
  }
}
