import { ApiProperty } from '@nestjs/swagger';

export class CreateInquiryResponseDto {
  @ApiProperty({ example: 'Inquiry Id' })
  inquiryId: string;
}
