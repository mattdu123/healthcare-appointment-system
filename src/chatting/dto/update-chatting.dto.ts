import { PartialType } from '@nestjs/mapped-types';
import { CreateChattingDto } from './create-chatting.dto';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateChattingDto extends PartialType(CreateChattingDto) {
  @ApiProperty({
    description: 'The ID of the conversation',
    example: '123',
  })
  id: string;

  @ApiProperty({
    description: 'The name of the conversation',
    example: 'John Doe',
  })
  name: string;

  @ApiProperty({
    description: 'The description of the conversation',
    example: 'This is a description of the conversation',
  })
  description: string;
}
