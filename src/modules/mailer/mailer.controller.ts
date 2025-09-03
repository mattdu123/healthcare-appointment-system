import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { MailerService } from './mailer.service';
import { Public } from '../auth/decorators/public.decorator';
import { SendEmailDto } from './dto/send-email.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Mailer')
@Controller('mailer')
export class MailerController {
  constructor(private readonly mailerService: MailerService) {}

  @Public()
  @Post('send-email')
  @HttpCode(HttpStatus.OK)
  async sendEmail(@Body() body: SendEmailDto) {
    const { to, subject, html } = body;
    const result = await this.mailerService.sendEmail(to, subject, html);
    return result;
  }
}
