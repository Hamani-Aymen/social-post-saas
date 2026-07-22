import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post as HttpPost,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { ListAvailablePagesUseCase } from '../application/use-cases/list-available-pages.use-case';
import { ConnectPageUseCase } from '../application/use-cases/connect-page.use-case';
import { ListConnectedPagesUseCase } from '../application/use-cases/list-connected-pages.use-case';
import { DisconnectPageUseCase } from '../application/use-cases/disconnect-page.use-case';
import { ConnectPageDto } from './dto/connect-page.dto';
import {
  AvailablePageDto,
  ConnectedPageDto,
  DisconnectPageResponseDto,
} from './dto/page-response.dto';

@ApiTags('integrations')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing, invalid, or expired token.' })
@UseGuards(JwtAuthGuard)
@Controller({ path: 'integrations', version: '1' })
export class IntegrationsController {
  constructor(
    private readonly listAvailablePagesUseCase: ListAvailablePagesUseCase,
    private readonly connectPageUseCase: ConnectPageUseCase,
    private readonly listConnectedPagesUseCase: ListConnectedPagesUseCase,
    private readonly disconnectPageUseCase: DisconnectPageUseCase,
  ) {}

  @HttpPost('facebook/connect')
  @ApiOperation({
    summary: 'List available Facebook Pages (OAuth token or env fallback)',
  })
  @ApiOkResponse({ type: AvailablePageDto, isArray: true })
  async startConnect(@CurrentUser() user: { id: string }): Promise<AvailablePageDto[]> {
    const result = await this.listAvailablePagesUseCase.execute({ userId: user.id });
    if (!result.ok) {
      throw new BadRequestException(result.error.message);
    }
    return result.value.map((p) => ({
      platformPageId: p.platformPageId,
      name: p.name,
    }));
  }

  @HttpPost('facebook/pages')
  @ApiOperation({ summary: 'Select and connect a Facebook Page (v1.0: max 1)' })
  @ApiCreatedResponse({ type: ConnectedPageDto })
  @ApiBadRequestResponse({ description: 'Already connected or invalid page.' })
  async connectPage(
    @CurrentUser() user: { id: string },
    @Body() dto: ConnectPageDto,
  ): Promise<ConnectedPageDto> {
    const result = await this.connectPageUseCase.execute({
      userId: user.id,
      platformPageId: dto.platformPageId,
    });
    if (!result.ok) {
      throw new BadRequestException(result.error.message);
    }
    return {
      id: result.value.id,
      platformPageId: result.value.platformPageId,
      name: result.value.name,
      status: result.value.status,
      connectedAt: result.value.connectedAt.toISOString(),
    };
  }

  @Get('pages')
  @ApiOperation({ summary: 'List connected Pages (always an array; v1.0 has 0 or 1)' })
  @ApiOkResponse({ type: ConnectedPageDto, isArray: true })
  async listPages(@CurrentUser() user: { id: string }): Promise<ConnectedPageDto[]> {
    const result = await this.listConnectedPagesUseCase.execute({ userId: user.id });
    if (!result.ok) {
      throw new BadRequestException(result.error.message);
    }
    return result.value.map((p) => ({
      id: p.id,
      platformPageId: p.platformPageId,
      name: p.name,
      status: p.status,
      connectedAt: p.connectedAt.toISOString(),
    }));
  }

  @Delete('pages/:id')
  @ApiOperation({ summary: 'Disconnect a Page' })
  @ApiOkResponse({ type: DisconnectPageResponseDto })
  @ApiNotFoundResponse({ description: 'Page not found.' })
  async disconnect(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
  ): Promise<DisconnectPageResponseDto> {
    const result = await this.disconnectPageUseCase.execute({
      userId: user.id,
      pageId: id,
    });
    if (!result.ok) {
      throw new NotFoundException(result.error.message);
    }
    return { success: true };
  }
}
