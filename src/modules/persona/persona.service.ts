// src/persona/persona.service.ts
import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config'; // To get API key and template ID
import { firstValueFrom } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PersonaService {
  private readonly logger = new Logger(PersonaService.name);
  private readonly personaApiKey: string | undefined;
  private readonly personaApiUrl: string | undefined;
  private readonly personaTemplateId: string | undefined;
  private readonly personaEnvironmentId: string | undefined;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService
  ) {
    // It's crucial to load these from environment variables for security
    this.personaApiKey = this.configService.get<string>('persona.apiKey');
    this.personaEnvironmentId = this.configService.get<string>(
      'persona.environmentId'
    );
    this.personaApiUrl = `${this.configService.get<string>('persona.apiBaseURL')}/inquiries`;

    this.personaTemplateId = this.configService.get<string>(
      'persona.inquiryTemplateId'
    );

    if (!this.personaApiKey) {
      this.logger.error('PERSONA_API_KEY is not set in environment variables.');
      throw new InternalServerErrorException(
        'Persona API key is not configured.'
      );
    }

    if (!this.personaApiUrl) {
      this.logger.error('PERSONA_API_KEY is not set in environment variables.');
      throw new InternalServerErrorException(
        'Persona API URL is not configured.'
      );
    }

    if (!this.personaTemplateId) {
      this.logger.error(
        'PERSONA_INQUIRY_TEMPLATE_ID is not set in environment variables.'
      );
      throw new InternalServerErrorException(
        'Persona Template ID is not configured.'
      );
    }
  }

  /**
   * Creates a new Persona inquiry via the Persona API.
   * @param referenceId An optional reference ID for your internal user.
   * @returns The inquiry ID from Persona.
   */
  async createInquiry(user: {
    id: string;
    email: string;
  }): Promise<{ inquiryId: string }> {
    try {
      this.logger.log(
        `Attempting to create Persona inquiry for referenceId: ${user.email}`
      );

      const headers = {
        Authorization: `Bearer ${this.personaApiKey}`,
        'Content-Type': 'application/json',
        'Persona-Version': '2023-01-05',
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data: any = {
        data: {
          attributes: {
            'inquiry-template-id': this.personaTemplateId,
          },
        },
      };

      if (user.email) {
        data.data.attributes['reference-id'] = user.email;
      }

      const response = await firstValueFrom(
        this.httpService.post(this.personaApiUrl!, data, { headers })
      );

      const inquiryId = response.data.data.id;
      console.log('inquiryId', inquiryId);

      await this.updateUserInquiryId(user.id, inquiryId);

      this.logger.log(`Successfully created Persona inquiry: ${inquiryId}`);
      return { inquiryId };
    } catch (error) {
      this.logger.error(
        `Error creating Persona inquiry: ${error.message}`,
        error.stack
      );
      // Log more details if available, especially from Persona's error response
      if (error.response) {
        this.logger.error(
          `Persona API Error Response: ${JSON.stringify(error.response.data)}`
        );
      }
      throw new InternalServerErrorException(
        'Failed to create Persona inquiry.'
      );
    }
  }

  private async updateUserInquiryId(userId: string, inquiryId: string) {
    try {
      await this.prisma.user.update({
        where: { id: userId },
        data: { inquiryId: inquiryId },
      });
      this.logger.log(`User's inquiry id updated successfully!`);
    } catch (error) {
      this.logger.error('Unable to update user inquiry id', error);
      throw error;
    }
  }

  async updateUserVerficationStatus(
    email: string,
    inquiryId: string,
    status: string
  ) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: email, inquiryId: inquiryId },
        select: { id: true, inquiryId: true, email: true },
      });

      if (!user)
        throw new NotFoundException(
          `No user found with reference-id as : ${email}`
        );

      // Convert string status to VerificationStatus enum
      let verificationStatus: string;
      switch (status.toLowerCase()) {
        case 'approved':
          verificationStatus = 'approved';
          break;
        case 'verified':
          verificationStatus = 'completed';
          break;
        case 'rejected':
        case 'declined':
          verificationStatus = 'declined';
          break;
        case 'pending':
        default:
          verificationStatus = 'pending';
          break;
      }

      await this.prisma.user.update({
        where: { id: user.id },
        data: { identityVerificationStatus: verificationStatus },
      });

      this.logger.log(
        `User identity verification ${verificationStatus} for reference-id ${email}`
      );
    } catch (error) {
      this.logger.error('Unable to update user verification status', error);
      throw error;
    }
  }
}
