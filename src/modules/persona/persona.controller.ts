// src/persona/persona.controller.ts
import {
  Controller,
  Post,
  Headers,
  Body,
  HttpStatus,
  Res,
  RawBodyRequest,
  Req,
} from '@nestjs/common';
import { Response } from 'express';
import { createHmac } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { Public } from '../auth/decorators/public.decorator';
import { PersonaService } from './persona.service';

@Controller('persona')
export class PersonaController {
  private readonly logger = new Logger(PersonaController.name);
  private readonly webhookSecret: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly personaService: PersonaService
  ) {
    this.webhookSecret = this.configService.get<string>(
      'persona.webHookSecret'
    )!;

    if (!this.webhookSecret) {
      this.logger.error(
        'PERSONA_WEBHOOK_SECRET is not set in environment variables.'
      );
    }
  }

  @Public()
  @Post('webhook')
  async handleWebhook(
    @Headers('persona-signature') signature: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    @Req() req: RawBodyRequest<any>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    @Body() body: any,
    @Res() res: Response
  ) {
    this.logger.log('Web Hook called!!');

    if (!signature) {
      this.logger.warn('Webhook received without Persona-Signature header.');
      return res
        .status(HttpStatus.BAD_REQUEST)
        .send('Webhook signature missing');
    }

    try {
      this.verifySignature(req.rawBody, signature);
    } catch (error) {
      this.logger.error(
        `Webhook signature verification failed: ${error.message}`
      );
      return res
        .status(HttpStatus.UNAUTHORIZED)
        .send('Invalid webhook signature');
    }

    // After verification, you can safely process the event
    const eventName = body.data.attributes.name;
    const inquiryId = body.data.attributes.payload.data.id;
    const referenceId =
      body.data.attributes.payload.data.attributes['reference-id'];
    const status = body.data.attributes.payload.data.attributes['status'];

    this.logger.log(
      `Received webhook event: ${eventName} for inquiry ID: ${inquiryId}`
    );

    // Handle different events based on the name
    switch (eventName) {
      case 'inquiry.completed':
        // The inquiry is complete, but not yet approved or declined
        await this.personaService.updateUserVerficationStatus(
          referenceId,
          inquiryId,
          status
        );
        break;
      case 'inquiry.approved':
        // The inquiry has been approved. Update your user's status.
        await this.personaService.updateUserVerficationStatus(
          referenceId,
          inquiryId,
          status
        );
        break;
      case 'inquiry.declined':
        // The inquiry has been declined. Update the user's status accordingly.
        await this.personaService.updateUserVerficationStatus(
          referenceId,
          inquiryId,
          status
        );
        break;
      case 'inquiry.created':
        // Handle cases where an inquiry is resumed by an agent
        await this.personaService.updateUserVerficationStatus(
          referenceId,
          inquiryId,
          status
        );
        break;
      default:
        // Handle other event types or ignore them
        this.logger.warn(`Unhandled webhook event: ${eventName}`);
        break;
    }

    // Acknowledge the webhook request to Persona
    return res.status(HttpStatus.NO_CONTENT).send();
  }

  /**
   * Verifies the HMAC-SHA256 signature of the incoming request.
   * @param rawBody The raw request body as a Buffer.
   * @param signatureHeader The value of the 'Persona-Signature' header.
   */
  private verifySignature(rawBody: Buffer, signatureHeader: string): boolean {
    const [t, v1] = signatureHeader
      .split(',')
      .map((pair) => pair.split('=')[1]);

    if (!t || !v1) {
      throw new Error('Invalid signature format.');
    }

    const payload = `${t}.${rawBody.toString('utf8')}`;
    const computedSignature = createHmac('sha256', this.webhookSecret)
      .update(payload)
      .digest('hex');

    if (computedSignature !== v1) {
      throw new Error('HMAC signature mismatch.');
    }

    // Optional: Check for timestamp replay attacks
    const toleranceInSeconds = 300; // 5 minutes
    const timestamp = parseInt(t, 10);
    const nowInSeconds = Math.floor(Date.now() / 1000);
    if (Math.abs(nowInSeconds - timestamp) > toleranceInSeconds) {
      throw new Error('Timestamp is too old or in the future.');
    }

    return true;
  }
}
