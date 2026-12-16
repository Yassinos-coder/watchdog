import { Global, Module } from '@nestjs/common';
import { PublicUrlService } from './services/public-url.service';

@Global()
@Module({
  providers: [PublicUrlService],
  exports: [PublicUrlService],
})
export class PublicUrlModule {}
