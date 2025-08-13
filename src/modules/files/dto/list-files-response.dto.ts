import { ApiProperty } from '@nestjs/swagger';
import { FileResponseDto } from './file-response.dto';
import { PaginationDto } from 'src/modules/common/dto';
export class ListFilesResponseDto {
  @ApiProperty({ type: [FileResponseDto] })
  files: FileResponseDto[];

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;
}
