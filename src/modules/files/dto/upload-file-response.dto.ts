import { ApiProperty } from '@nestjs/swagger';
import { FileResponseDto } from './file-response.dto';

export class UploadFileOneResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ type: FileResponseDto })
  file: FileResponseDto;
}

export class UploadFileManyResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ type: [FileResponseDto] })
  files: FileResponseDto[];

  @ApiProperty({
    type: 'array',
    items: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        reason: { type: 'string' },
      },
    },
    required: false,
  })
  invalidFiles?: { name: string; reason: string }[];
}
