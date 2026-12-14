import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LibAuthGuard, RequireAnyPermission } from '@rikkriuk/libs-auth';
import { CmsContentService } from '../services/cms-content.service';

@ApiTags('CMS Dashboard')
@ApiBearerAuth()
@UseGuards(LibAuthGuard)
@Controller('v1/cms/dashboard')
export class CmsDashboardController {
  constructor(private readonly cmsService: CmsContentService) {}

  @Get('stats')
  @RequireAnyPermission(
    { resource: 'PROJECT', action: 'LIST' },
    { resource: 'CONTACT', action: 'LIST' },
    { resource: 'SITE_PROFILE', action: 'DETAIL' },
  )
  @ApiOperation({ summary: 'Get portfolio CMS dashboard counts' })
  getStats() {
    return this.cmsService.getDashboardStats();
  }
}
