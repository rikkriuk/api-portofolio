import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public, RateLimit, RateLimitGuard } from '@rikkriuk/libs-auth';
import type { Request, Response } from 'express';
import { streamPrivateAudioFile } from '../audio-stream.helper';
import { LetterAccessGuard, type LetterRequest } from '../letter-access.guard';
import { VerifyLetterAccessDto } from '../letters.contract';
import { LettersService } from '../letters.service';

@ApiTags('Private Letters')
@Controller('v1/letters')
export class LettersController {
  constructor(private readonly lettersService: LettersService) {}

  @Public()
  @Post('verify')
  @UseGuards(RateLimitGuard)
  @RateLimit({ limit: 15, windowSeconds: 600 })
  @ApiOperation({
    summary: 'Verify recipient full name & passcode to obtain scoped letter token',
  })
  async verify(
    @Body() dto: VerifyLetterAccessDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const result = await this.lettersService.verifyAccess(dto, {
      ip: req.ip || 'unknown',
      userAgent: req.get('user-agent') || 'Tidak diketahui',
    });

    res.setHeader(
      'Cache-Control',
      'no-store, no-cache, must-revalidate, private',
    );
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.status(result.statusCode).json(result.body);
  }

  @Get('content')
  @ApiBearerAuth()
  @UseGuards(LetterAccessGuard)
  @ApiOperation({
    summary: 'Fetch decrypted private letter content (requires verified letter token)',
  })
  getContent(@Req() req: LetterRequest) {
    if (!req.letterRecord) {
      throw new UnauthorizedException(
        'Akses tidak valid atau sudah kedaluwarsa.',
      );
    }
    return this.lettersService.getVerifiedContent(req.letterRecord);
  }

  @Get('audio')
  @ApiBearerAuth()
  @UseGuards(LetterAccessGuard)
  @ApiOperation({
    summary: 'Stream private letter audio track with HTTP Range support',
  })
  async getAudio(@Req() req: LetterRequest, @Res() res: Response) {
    if (!req.letterRecord) {
      throw new UnauthorizedException(
        'Akses tidak valid atau sudah kedaluwarsa.',
      );
    }
    const filePath = await this.lettersService.resolvePrivateAudioPath(
      req.letterRecord,
    );
    await streamPrivateAudioFile(filePath, req, res);
  }
}
