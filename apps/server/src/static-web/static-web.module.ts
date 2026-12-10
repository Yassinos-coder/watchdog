import { existsSync } from 'node:fs';
import { DynamicModule, Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { APP_PAGE_PATH } from './static-web.constants';

@Module({})
export class StaticWebModule {
  static register(): DynamicModule {
    const rootPath = process.env.WEB_DIST_PATH;
    if (!rootPath || !existsSync(rootPath)) {
      return { module: StaticWebModule };
    }
    return {
      module: StaticWebModule,
      imports: [
        ServeStaticModule.forRoot({
          rootPath,
          renderPath: APP_PAGE_PATH,
          exclude: [`/${process.env.API_PREFIX || 'api'}/{*path}`],
        }),
      ],
    };
  }
}
