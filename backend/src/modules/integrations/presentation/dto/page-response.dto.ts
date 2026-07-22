import { ApiProperty } from '@nestjs/swagger';

export class AvailablePageDto {
  @ApiProperty({ example: 'fake-page-setif' })
  platformPageId!: string;

  @ApiProperty({ example: 'Boutique Demo Sétif' })
  name!: string;
}

export class ConnectedPageDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'fake-page-setif' })
  platformPageId!: string;

  @ApiProperty({ example: 'Boutique Demo Sétif' })
  name!: string;

  @ApiProperty({ example: 'CONNECTED' })
  status!: string;

  @ApiProperty({ type: String, format: 'date-time' })
  connectedAt!: string;
}

export class DisconnectPageResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;
}
