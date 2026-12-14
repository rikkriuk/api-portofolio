import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LibAuthGuard, RequirePermission } from '@rikkriuk/libs-auth';
import { UpdateSiteProfileDto } from '../contracts/site-profile.contract';
import { CmsContentService } from '../services/cms-content.service';

@ApiTags('CMS Site Profile')
@ApiBearerAuth()
@UseGuards(LibAuthGuard)
@Controller('v1/cms/profile')
export class CmsProfileController {
  constructor(private readonly cmsService: CmsContentService) {}

  @Get()
  @RequirePermission('SITE_PROFILE', 'DETAIL')
  @ApiOperation({ summary: 'Get singleton site profile & copywriting' })
  getProfile() {
    return this.cmsService.getSiteProfile();
  }

  @Put()
  @RequirePermission('SITE_PROFILE', 'UPDATE')
  @ApiOperation({ summary: 'Update singleton site profile & copywriting' })
  updateProfile(@Body() dto: UpdateSiteProfileDto) {
    return this.cmsService.updateSiteProfile(dto);
  }
}
