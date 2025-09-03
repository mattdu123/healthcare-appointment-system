import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class MailerService {
  private resend: Resend;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('resend.apiKey');
    if (!apiKey) {
      throw new Error(
        'RESEND_API_KEY is not defined in the environment variables.'
      );
    }
    this.resend = new Resend(apiKey);
  }

  async sendEmail(to: string, subject: string, htmlContent: string) {
    try {
      const { data, error } = await this.resend.emails.send({
        from: 'Your Company <onboarding@resend.dev>', // Your verified Resend domain or email
        to: [to],
        subject,
        html: htmlContent,
      });

      if (error) {
        console.error({ error });
        throw new InternalServerErrorException('Failed to send email.');
      }

      console.log('Email sent successfully:', data);
      return data;
    } catch (err) {
      console.error('Error sending email:', err);
      throw new InternalServerErrorException(
        'An unexpected error occurred while sending the email.'
      );
    }
  }
}
