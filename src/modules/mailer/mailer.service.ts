// mailer.service.ts
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailerService as NestMailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailerService {
  constructor(
    private readonly nestMailerService: NestMailerService,
    private configService: ConfigService
  ) {}

  async sendEmail(to: string, subject: string, htmlContent: string) {
    try {
      const fromEmail = this.configService.get<string>('mailer.fromEmail');
      if (!fromEmail) {
        throw new Error(
          'mailer.fromEmail is not defined in the environment variables.'
        );
      }

      await this.nestMailerService.sendMail({
        to: to,
        from: fromEmail,
        subject,
        html: htmlContent,
      });

      console.log('Email sent successfully');
      return { success: true, message: 'Email sent successfully' };
    } catch (err) {
      console.error('Error sending email:', err);
      throw new InternalServerErrorException(
        'An unexpected error occurred while sending the email.'
      );
    }
  }
}
