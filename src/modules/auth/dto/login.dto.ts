import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
    @ApiProperty({ example: 'test@test.com', description: 'The email of the user' })
    email: string;
    @ApiProperty({ example: 'Password123!', description: 'The password of the user' })
    password: string;
}
