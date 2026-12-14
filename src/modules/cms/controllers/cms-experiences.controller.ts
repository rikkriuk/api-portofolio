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
  CreateExperienceDto,
  ListExperiencesDto,
  UpdateExperienceDto,
} from '../contracts/cms-items.contract';
import { CmsContentService } from '../services/cms-content.service';

@ApiTags('CMS Experiences')
@ApiBearerAuth()
@UseGuards(LibAuthGuard)
@Controller('v1/cms/experiences')
export class CmsExperiencesController {
  constructor(private readonly cmsService: CmsContentService) {}

  @Get()
  @RequirePermission('EXPERIENCE', 'LIST')
  @ApiOperation({ summary: 'List work experiences with pagination' })
  list(@Query() query: ListExperiencesDto) {
    return this.cmsService.listExperiences(query);
  }

  @Get(':id')
  @RequirePermission('EXPERIENCE', 'DETAIL')
  @ApiOperation({ summary: 'Get experience detail' })
  detail(@Param('id', ParseUUIDPipe) id: string) {
    return this.cmsService.getExperience(id);
  }

  @Post()
  @RequirePermission('EXPERIENCE', 'CREATE')
  @ApiOperation({ summary: 'Create work experience' })
  create(@Body() dto: CreateExperienceDto) {
    return this.cmsService.createExperience(dto);
  }

  @Patch(':id')
  @RequirePermission('EXPERIENCE', 'UPDATE')
  @ApiOperation({ summary: 'Update work experience' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateExperienceDto,
  ) {
    return this.cmsService.updateExperience(id, dto);
  }

  @Delete(':id')
  @RequirePermission('EXPERIENCE', 'SOFT_DELETE')
  @ApiOperation({ summary: 'Soft delete work experience' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.cmsService.deleteExperience(id);
  }
}
