import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export class ReplyMessageDto {
  @ApiProperty({ example: 'Yes, we have size 42 in stock.' })
  @IsString()
  @MinLength(1)
  text!: string;
}

export class UpdateConversationDto {
  @ApiPropertyOptional({ enum: ['NEW', 'OPEN', 'ARCHIVED'] })
  @IsOptional()
  @IsIn(['NEW', 'OPEN', 'ARCHIVED'])
  status?: 'NEW' | 'OPEN' | 'ARCHIVED';

  @ApiPropertyOptional({ description: 'Clear unread count (does not change status)' })
  @IsOptional()
  @IsBoolean()
  markRead?: boolean;
}

export class SimulateIncomingMessageDto {
  @ApiProperty({ example: 'Salam, is the blue jacket still available?' })
  @IsString()
  @MinLength(1)
  text!: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsString()
  pageId?: string;

  @ApiPropertyOptional({ example: 'Demo Customer' })
  @IsOptional()
  @IsString()
  customerName?: string;
}
