import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '@rikkriuk/libs-auth';
import { CmsContentService } from '../services/cms-content.service';

@ApiTags('Public Portfolio')
@Controller('v1/public/portfolio')
export class PublicPortfolioController {
  constructor(private readonly cmsService: CmsContentService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get aggregated active portfolio content for storefront' })
  getPortfolioBundle() {
    return this.cmsService.getPublicBundle();
  }
}
