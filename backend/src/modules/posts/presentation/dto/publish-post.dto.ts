import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class PublishPostDto {
  @ApiProperty({
    format: 'uuid',
    description: 'Target connected Page id (required even when only one Page is connected)',
  })
  @IsUUID()
  pageId!: string;
}
