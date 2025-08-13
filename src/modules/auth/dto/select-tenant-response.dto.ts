import { ApiProperty } from '@nestjs/swagger';

export class SelectTenantResponseDto {
  @ApiProperty({ description: 'The access token for the user' })
  access_token: string;
}
