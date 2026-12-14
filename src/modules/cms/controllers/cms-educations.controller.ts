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
  CreateEducationDto,
  ListEducationsDto,
  UpdateEducationDto,
} from '../contracts/cms-items.contract';
import { CmsContentService } from '../services/cms-content.service';

@ApiTags('CMS Educations & Bootcamps')
@ApiBearerAuth()
@UseGuards(LibAuthGuard)
@Controller('v1/cms/educations')
export class CmsEducationsController {
  constructor(private readonly cmsService: CmsContentService) {}

  @Get()
  @RequirePermission('EDUCATION', 'LIST')
  @ApiOperation({ summary: 'List educations & bootcamps with pagination' })
  list(@Query() query: ListEducationsDto) {
    return this.cmsService.listEducations(query);
  }

  @Get(':id')
  @RequirePermission('EDUCATION', 'DETAIL')
  @ApiOperation({ summary: 'Get education detail' })
  detail(@Param('id', ParseUUIDPipe) id: string) {
    return this.cmsService.getEducation(id);
  }

  @Post()
  @RequirePermission('EDUCATION', 'CREATE')
  @ApiOperation({ summary: 'Create education or bootcamp' })
  create(@Body() dto: CreateEducationDto) {
    return this.cmsService.createEducation(dto);
  }

  @Patch(':id')
  @RequirePermission('EDUCATION', 'UPDATE')
  @ApiOperation({ summary: 'Update education or bootcamp' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEducationDto,
  ) {
    return this.cmsService.updateEducation(id, dto);
  }

  @Delete(':id')
  @RequirePermission('EDUCATION', 'SOFT_DELETE')
  @ApiOperation({ summary: 'Soft delete education or bootcamp' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.cmsService.deleteEducation(id);
  }
}
