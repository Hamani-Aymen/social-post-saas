import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ConnectPageDto {
  @ApiProperty({ example: 'fake-page-setif' })
  @IsString()
  @MinLength(1)
  platformPageId!: string;
}
