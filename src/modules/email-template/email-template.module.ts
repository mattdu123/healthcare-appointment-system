import { Module, Global } from '@nestjs/common';
import { EmailTemplateService } from './email-template.service';

@Global()
@Module({
  providers: [EmailTemplateService],
  exports: [EmailTemplateService],
})
export class EmailTemplateModule {}
