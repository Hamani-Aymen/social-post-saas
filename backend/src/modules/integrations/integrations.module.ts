import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GraphHttpClient } from 'common/http/graph-http.client';
import { AuthModule } from '../auth/auth.module';
import { PAGE_REPOSITORY } from './domain/repositories/page.repository';
import { FACEBOOK_AUTH_REPOSITORY } from './domain/repositories/facebook-auth.repository';
import { FACEBOOK_PORT } from './domain/ports/facebook.port';
import { PrismaPageRepository } from './infrastructure/prisma-page.repository';
import { PrismaFacebookAuthRepository } from './infrastructure/prisma-facebook-auth.repository';
import { FakeFacebookAdapter } from './infrastructure/fake-facebook.adapter';
import { RealFacebookAdapter } from './infrastructure/real-facebook.adapter';
import { ListAvailablePagesUseCase } from './application/use-cases/list-available-pages.use-case';
import { ConnectPageUseCase } from './application/use-cases/connect-page.use-case';
import { ListConnectedPagesUseCase } from './application/use-cases/list-connected-pages.use-case';
import { DisconnectPageUseCase } from './application/use-cases/disconnect-page.use-case';
import { GetFacebookOAuthUrlUseCase } from './application/use-cases/get-facebook-oauth-url.use-case';
import { HandleFacebookOAuthCallbackUseCase } from './application/use-cases/handle-facebook-oauth-callback.use-case';
import { IntegrationsController } from './presentation/integrations.controller';
import { FacebookOAuthController } from './presentation/facebook-oauth.controller';

@Module({
  imports: [AuthModule],
  controllers: [IntegrationsController, FacebookOAuthController],
  providers: [
    GraphHttpClient,
    {
      provide: PAGE_REPOSITORY,
      useClass: PrismaPageRepository,
    },
    {
      provide: FACEBOOK_AUTH_REPOSITORY,
      useClass: PrismaFacebookAuthRepository,
    },
    {
      provide: FACEBOOK_PORT,
      useFactory: (config: ConfigService, graphHttp: GraphHttpClient) => {
        const adapter = config.get<string>('FACEBOOK_ADAPTER', 'fake');
        if (adapter === 'real') {
          return new RealFacebookAdapter(config, graphHttp);
        }
        return new FakeFacebookAdapter();
      },
      inject: [ConfigService, GraphHttpClient],
    },
    ListAvailablePagesUseCase,
    ConnectPageUseCase,
    ListConnectedPagesUseCase,
    DisconnectPageUseCase,
    GetFacebookOAuthUrlUseCase,
    HandleFacebookOAuthCallbackUseCase,
  ],
  exports: [FACEBOOK_PORT, PAGE_REPOSITORY],
})
export class IntegrationsModule {}
