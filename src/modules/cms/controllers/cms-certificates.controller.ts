import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LibAuthGuard, RequirePermission } from '@rikkriuk/libs-auth';
import {
  CreateCertificateDto,
  ListCertificatesDto,
  UpdateCertificateDto,
} from '../contracts/cms-items.contract';
import { CmsContentService } from '../services/cms-content.service';

@ApiTags('CMS Certificates')
@ApiBearerAuth()
@UseGuards(LibAuthGuard)
@Controller('v1/cms/certificates')
export class CmsCertificatesController {
  constructor(private readonly cmsService: CmsContentService) {}

  @Get()
  @RequirePermission('CERTIFICATE', 'LIST')
  @ApiOperation({ summary: 'List certificates with pagination' })
  list(@Query() query: ListCertificatesDto) {
    return this.cmsService.listCertificates(query);
  }

  @Get(':id')
  @RequirePermission('CERTIFICATE', 'DETAIL')
  @ApiOperation({ summary: 'Get certificate detail' })
  detail(@Param('id', ParseUUIDPipe) id: string) {
    return this.cmsService.getCertificate(id);
  }

  @Post()
  @RequirePermission('CERTIFICATE', 'CREATE')
  @ApiOperation({ summary: 'Create certificate' })
  create(@Body() dto: CreateCertificateDto) {
    return this.cmsService.createCertificate(dto);
  }

  @Patch(':id')
  @RequirePermission('CERTIFICATE', 'UPDATE')
  @ApiOperation({ summary: 'Update certificate' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCertificateDto,
  ) {
    return this.cmsService.updateCertificate(id, dto);
  }

  @Delete(':id')
  @RequirePermission('CERTIFICATE', 'SOFT_DELETE')
  @ApiOperation({ summary: 'Soft delete certificate' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.cmsService.deleteCertificate(id);
  }
}
