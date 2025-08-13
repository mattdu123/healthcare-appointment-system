import { ApiProperty } from '@nestjs/swagger';
import { FileSource } from '@prisma/client';
import { CreatedByUserDto } from '../../common/dto/created-by-user.dto';

export class FileResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'document.pdf' })
  filename: string;

  @ApiProperty({ example: 'Original Document.pdf' })
  originalName: string;

  @ApiProperty({ example: 'application/pdf' })
  mimeType: string;

  @ApiProperty({ example: '/path/to/file/document.pdf' })
  path: string;

  @ApiProperty({ example: 1024 })
  size: number;

  @ApiProperty({ enum: FileSource })
  source: FileSource;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ type: CreatedByUserDto, required: false })
  createdBy?: CreatedByUserDto;
}
