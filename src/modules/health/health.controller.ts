import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '@rikkriuk/libs-auth';

@ApiTags('Health')
@Controller('v1/health')
export class HealthController {
  @Public()
  @Get()
  @ApiOperation({ summary: 'Health check for api-portofolio' })
  check() {
    return {
      status: 'ok',
      service: 'api-portofolio',
      timestamp: new Date().toISOString(),
    };
  }
}
