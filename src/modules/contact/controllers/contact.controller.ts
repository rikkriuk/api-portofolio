import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LibAuthGuard, RequirePermission } from '@rikkriuk/libs-auth';
import { ListContactDto, UpdateContactStatusDto } from '../contact.contract';
import { ContactService } from '../contact.service';

@ApiTags('Contact Admin')
@ApiBearerAuth()
@UseGuards(LibAuthGuard)
@Controller('v1/contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Get()
  @RequirePermission('CONTACT', 'LIST')
  @ApiOperation({ summary: 'List portfolio contact inquiries (protected)' })
  findAll(@Query() query: ListContactDto) {
    return this.contactService.findAll(query);
  }

  @Patch(':id/status')
  @RequirePermission('CONTACT', 'UPDATE')
  @ApiOperation({ summary: 'Update inquiry status (protected)' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateContactStatusDto,
  ) {
    return this.contactService.updateStatus(id, dto);
  }

  @Delete(':id')
  @RequirePermission('CONTACT', 'SOFT_DELETE')
  @ApiOperation({ summary: 'Delete contact inquiry (protected)' })
  softDelete(@Param('id', ParseUUIDPipe) id: string) {
    return this.contactService.softDelete(id);
  }
}
