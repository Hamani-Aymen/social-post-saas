import { BadRequestException, Body, Controller, Post as HttpPost, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { SimulateIncomingMessageUseCase } from '../application/use-cases/simulate-incoming-message.use-case';
import { SimulateIncomingMessageDto } from './dto/conversation.dto';
import { SimulateIncomingResponseDto } from './dto/conversation-response.dto';

/**
 * Registered only when APP_ENV=development (see ConversationsModule).
 * Must not be present in production module graph.
 */
@ApiTags('dev')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing, invalid, or expired token.' })
@UseGuards(JwtAuthGuard)
@Controller({ path: 'dev', version: '1' })
export class DevSimulatorController {
  constructor(private readonly simulateIncomingMessageUseCase: SimulateIncomingMessageUseCase) {}

  @HttpPost('simulate-incoming-message')
  @ApiOperation({
    summary: 'DEV ONLY: simulate a customer Messenger message into the inbox',
  })
  @ApiCreatedResponse({ type: SimulateIncomingResponseDto })
  async simulate(
    @CurrentUser() user: { id: string },
    @Body() dto: SimulateIncomingMessageDto,
  ): Promise<SimulateIncomingResponseDto> {
    const result = await this.simulateIncomingMessageUseCase.execute({
      userId: user.id,
      pageId: dto.pageId,
      customerName: dto.customerName,
      text: dto.text,
    });
    if (!result.ok) {
      throw new BadRequestException(result.error.message);
    }
    return result.value;
  }
}
