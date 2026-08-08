import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { IntegrationsModule } from '../integrations/integrations.module';
import {
  CONVERSATION_REPOSITORY,
  MESSAGE_REPOSITORY,
} from './domain/repositories/conversation.repository';
import {
  PrismaConversationRepository,
  PrismaMessageRepository,
} from './infrastructure/prisma-conversation.repository';
import { ListConversationsUseCase } from './application/use-cases/list-conversations.use-case';
import { GetMessagesUseCase } from './application/use-cases/get-messages.use-case';
import { ReplyToConversationUseCase } from './application/use-cases/reply-to-conversation.use-case';
import { UpdateConversationUseCase } from './application/use-cases/update-conversation.use-case';
import { SimulateIncomingMessageUseCase } from './application/use-cases/simulate-incoming-message.use-case';
import { ReceiveIncomingMessageUseCase } from './application/use-cases/receive-incoming-message.use-case';
import { ConversationsController } from './presentation/conversations.controller';
import { MessengerWebhookController } from './presentation/messenger-webhook.controller';
import { DevSimulatorController } from './presentation/dev-simulator.controller';

/** Module-level gate: controller is absent unless APP_ENV=development.
 * Nest cannot inject ConfigService into @Module decorators. Production preload is
 * `import './config/load-env'` as the first line of `main.ts` (before AppModule).
 * APP_ENV is still validated by ConfigModule.forRoot({ validate }).
 */
const isDevelopment = (): boolean => process.env.APP_ENV === 'development';

@Module({
  imports: [AuthModule, IntegrationsModule],
  controllers: [
    ConversationsController,
    MessengerWebhookController,
    ...(isDevelopment() ? [DevSimulatorController] : []),
  ],
  providers: [
    {
      provide: CONVERSATION_REPOSITORY,
      useClass: PrismaConversationRepository,
    },
    {
      provide: MESSAGE_REPOSITORY,
      useClass: PrismaMessageRepository,
    },
    ListConversationsUseCase,
    GetMessagesUseCase,
    ReplyToConversationUseCase,
    UpdateConversationUseCase,
    SimulateIncomingMessageUseCase,
    ReceiveIncomingMessageUseCase,
  ],
})
export class ConversationsModule {}
