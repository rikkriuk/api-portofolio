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
  CreateSkillDto,
  ListSkillsDto,
  UpdateSkillDto,
} from '../contracts/cms-items.contract';
import { CmsContentService } from '../services/cms-content.service';

@ApiTags('CMS Skills')
@ApiBearerAuth()
@UseGuards(LibAuthGuard)
@Controller('v1/cms/skills')
export class CmsSkillsController {
  constructor(private readonly cmsService: CmsContentService) {}

  @Get()
  @RequirePermission('SKILL', 'LIST')
  @ApiOperation({ summary: 'List tech & soft skills with pagination' })
  list(@Query() query: ListSkillsDto) {
    return this.cmsService.listSkills(query);
  }

  @Get(':id')
  @RequirePermission('SKILL', 'DETAIL')
  @ApiOperation({ summary: 'Get skill detail' })
  detail(@Param('id', ParseUUIDPipe) id: string) {
    return this.cmsService.getSkill(id);
  }

  @Post()
  @RequirePermission('SKILL', 'CREATE')
  @ApiOperation({ summary: 'Create skill' })
  create(@Body() dto: CreateSkillDto) {
    return this.cmsService.createSkill(dto);
  }

  @Patch(':id')
  @RequirePermission('SKILL', 'UPDATE')
  @ApiOperation({ summary: 'Update skill' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSkillDto,
  ) {
    return this.cmsService.updateSkill(id, dto);
  }

  @Delete(':id')
  @RequirePermission('SKILL', 'SOFT_DELETE')
  @ApiOperation({ summary: 'Soft delete skill' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.cmsService.deleteSkill(id);
  }
}
