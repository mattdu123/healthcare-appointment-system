import { ApiProperty } from '@nestjs/swagger';

export class UploadFileOneDto {
  @ApiProperty({ type: 'string', format: 'binary' })
  file: Express.Multer.File;
}

export class UploadFileManyDto {
  @ApiProperty({ type: 'array', items: { type: 'string', format: 'binary' } })
  files: UploadFileOneDto[];
}
