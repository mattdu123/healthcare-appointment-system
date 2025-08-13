import { ApiProperty } from '@nestjs/swagger';

export class SelectTenantDto {
    @ApiProperty({ example: 'test@test.com', description: 'The email of the user' })
    email: string;
    @ApiProperty({ example: 1, description: 'The id of the tenant' })
    tenantId: number;
    @ApiProperty({ description: 'The token that will be used to select the tenant' })
    token: string;
}