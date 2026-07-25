import { ApiProperty } from '@nestjs/swagger';

export class ConversationResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  pageId!: string;

  @ApiProperty()
  customerPsid!: string;

  @ApiProperty()
  customerName!: string;

  @ApiProperty({ type: String, format: 'date-time' })
  lastMessageAt!: string;

  @ApiProperty({ enum: ['NEW', 'OPEN', 'ARCHIVED'] })
  status!: string;

  @ApiProperty()
  unreadCount!: number;
}

export class MessageResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  conversationId!: string;

  @ApiProperty({ enum: ['IN', 'OUT'] })
  direction!: string;

  @ApiProperty()
  text!: string;

  @ApiProperty({ nullable: true })
  metaMessageId!: string | null;

  @ApiProperty({ type: String, format: 'date-time' })
  sentAt!: string;
}

export class SimulateIncomingResponseDto {
  @ApiProperty({ format: 'uuid' })
  conversationId!: string;

  @ApiProperty({ format: 'uuid' })
  messageId!: string;
}
