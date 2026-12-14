import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public, RateLimit, RateLimitGuard } from '@rikkriuk/libs-auth';
import type { Request } from 'express';
import { CreateContactDto } from '../contact.contract';
import { ContactService } from '../contact.service';

@ApiTags('Public Contact')
@UseGuards(RateLimitGuard)
@Controller('v1/contact')
export class PublicContactController {
  constructor(private readonly contactService: ContactService) {}

  @Public()
  @Post()
  @RateLimit({ limit: 8, windowSeconds: 300 })
  @ApiOperation({ summary: 'Submit portfolio contact inquiry' })
  create(@Body() dto: CreateContactDto, @Req() req: Request) {
    return this.contactService.create(dto, {
      ipAddress: req.ip ?? null,
      userAgent: req.get('user-agent') ?? null,
    });
  }
}
