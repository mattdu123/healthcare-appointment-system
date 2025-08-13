import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from './modules/auth/decorators/public.decorator';

@ApiTags('App')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get('api/health')
  @ApiOperation({ summary: 'Health check endpoint' })
  healthCheck() {
    return this.appService.getHealthStatus();
  }

  @Public()
  @Get('version')
  @ApiOperation({ summary: 'Get API version' })
  getVersion() {
    return this.appService.getVersion();
  }
}
