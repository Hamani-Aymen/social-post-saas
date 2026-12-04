import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post as HttpPost,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { ListConversationsUseCase } from '../application/use-cases/list-conversations.use-case';
import { GetMessagesUseCase } from '../application/use-cases/get-messages.use-case';
import { ReplyToConversationUseCase } from '../application/use-cases/reply-to-conversation.use-case';
import { UpdateConversationUseCase } from '../application/use-cases/update-conversation.use-case';
import { ReplyMessageDto, UpdateConversationDto } from './dto/conversation.dto';
import { ConversationResponseDto, MessageResponseDto } from './dto/conversation-response.dto';

@ApiTags('conversations')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing, invalid, or expired token.' })
@UseGuards(JwtAuthGuard)
@Controller({ path: 'conversations', version: '1' })
export class ConversationsController {
  constructor(
    private readonly listConversationsUseCase: ListConversationsUseCase,
    private readonly getMessagesUseCase: GetMessagesUseCase,
    private readonly replyToConversationUseCase: ReplyToConversationUseCase,
    private readonly updateConversationUseCase: UpdateConversationUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List conversations for the active connected Page' })
  @ApiQuery({ name: 'pageId', required: false })
  @ApiOkResponse({ type: ConversationResponseDto, isArray: true })
  async list(
    @CurrentUser() user: { id: string },
    @Query('pageId') pageId?: string,
  ): Promise<ConversationResponseDto[]> {
    const result = await this.listConversationsUseCase.execute({
      userId: user.id,
      pageId,
    });
    if (!result.ok) {
      throw new BadRequestException(result.error.message);
    }
    return result.value.map((c) => ({
      id: c.id,
      pageId: c.pageId,
      customerPsid: c.customerPsid,
      customerName: c.customerName,
      lastMessageAt: c.lastMessageAt.toISOString(),
      status: c.status,
      unreadCount: c.unreadCount,
    }));
  }

  @Get(':id/messages')
  @ApiOperation({ summary: 'List messages in a conversation (marks as read)' })
  @ApiOkResponse({ type: MessageResponseDto, isArray: true })
  @ApiNotFoundResponse({ description: 'Conversation not found.' })
  async messages(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
  ): Promise<MessageResponseDto[]> {
    const result = await this.getMessagesUseCase.execute({
      userId: user.id,
      conversationId: id,
    });
    if (!result.ok) {
      throw new NotFoundException(result.error.message);
    }
    return result.value.map((m) => ({
      id: m.id,
      conversationId: m.conversationId,
      direction: m.direction,
      text: m.text,
      metaMessageId: m.metaMessageId,
      sentAt: m.sentAt.toISOString(),
    }));
  }

  @HttpPost(':id/messages')
  @ApiOperation({ summary: 'Reply to a conversation via Send API (fake adapter)' })
  @ApiCreatedResponse({ type: MessageResponseDto })
  @ApiBadRequestResponse({ description: 'Validation or domain error.' })
  async reply(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: ReplyMessageDto,
  ): Promise<MessageResponseDto> {
    const result = await this.replyToConversationUseCase.execute({
      userId: user.id,
      conversationId: id,
      text: dto.text,
    });
    if (!result.ok) {
      throw new BadRequestException(result.error.message);
    }
    return {
      id: result.value.id,
      conversationId: result.value.conversationId,
      direction: result.value.direction,
      text: result.value.text,
      metaMessageId: result.value.metaMessageId,
      sentAt: result.value.sentAt.toISOString(),
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update conversation status (e.g. archive) or mark read' })
  @ApiOkResponse({ schema: { properties: { success: { type: 'boolean' } } } })
  @ApiNotFoundResponse({ description: 'Conversation not found.' })
  async update(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: UpdateConversationDto,
  ): Promise<{ success: true }> {
    const result = await this.updateConversationUseCase.execute({
      userId: user.id,
      conversationId: id,
      status: dto.status,
      markRead: dto.markRead,
    });
    if (!result.ok) {
      throw new NotFoundException(result.error.message);
    }
    return { success: true };
  }
}
