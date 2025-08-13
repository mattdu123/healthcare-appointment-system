import { ApiProperty } from '@nestjs/swagger';

export class CreatedByUserDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'John Doe', required: false })
  name: string | null;

  @ApiProperty({ example: 'john@example.com' })
  email: string;
}
