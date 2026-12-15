import { Controller, Get, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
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

  @Public()
  @Get('resume/download')
  @ApiQuery({ name: 'locale', required: false, example: 'id' })
  @ApiOperation({ summary: 'Download active portfolio resume as a PDF attachment' })
  async downloadResumePdf(
    @Query('locale') locale: string | undefined,
    @Res() res: Response,
  ) {
    const { buffer, filename } =
      await this.cmsService.getDownloadableResumePdf(locale);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
    );
    res.setHeader('Content-Length', String(buffer.length));
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(buffer);
  }
}
