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
  CreateProjectDto,
  ListProjectsDto,
  UpdateProjectDto,
} from '../contracts/cms-items.contract';
import { CmsContentService } from '../services/cms-content.service';

@ApiTags('CMS Projects')
@ApiBearerAuth()
@UseGuards(LibAuthGuard)
@Controller('v1/cms/projects')
export class CmsProjectsController {
  constructor(private readonly cmsService: CmsContentService) {}

  @Get()
  @RequirePermission('PROJECT', 'LIST')
  @ApiOperation({ summary: 'List projects with pagination' })
  list(@Query() query: ListProjectsDto) {
    return this.cmsService.listProjects(query);
  }

  @Get(':id')
  @RequirePermission('PROJECT', 'DETAIL')
  @ApiOperation({ summary: 'Get project detail' })
  detail(@Param('id', ParseUUIDPipe) id: string) {
    return this.cmsService.getProject(id);
  }

  @Post()
  @RequirePermission('PROJECT', 'CREATE')
  @ApiOperation({ summary: 'Create project' })
  create(@Body() dto: CreateProjectDto) {
    return this.cmsService.createProject(dto);
  }

  @Patch(':id')
  @RequirePermission('PROJECT', 'UPDATE')
  @ApiOperation({ summary: 'Update project' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProjectDto,
  ) {
    return this.cmsService.updateProject(id, dto);
  }

  @Delete(':id')
  @RequirePermission('PROJECT', 'SOFT_DELETE')
  @ApiOperation({ summary: 'Soft delete project' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.cmsService.deleteProject(id);
  }
}
