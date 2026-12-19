import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Put,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { LibAuthGuard, RequirePermission } from '@rikkriuk/libs-auth';
import type { Request, Response } from 'express';
import { streamPrivateAudioFile } from '../audio-stream.helper';
import { UpdatePrivateLetterDto } from '../letters.contract';
import {
  LettersService,
  MAX_LETTER_AUDIO_BYTES,
  type UploadedAudioFile,
} from '../letters.service';

@ApiTags('CMS Private Letters')
@ApiBearerAuth()
@UseGuards(LibAuthGuard)
@Controller('v1/cms/letters')
export class CmsLettersController {
  constructor(private readonly lettersService: LettersService) {}

  @Get('default')
  @RequirePermission('LETTER', 'DETAIL')
  @ApiOperation({ summary: 'Get private letter config and decrypted content for CMS' })
  getDetail() {
    return this.lettersService.getCmsLetterDetail('default');
  }

  @Put('default')
  @RequirePermission('LETTER', 'UPDATE')
  @ApiOperation({ summary: 'Update private letter content, recipient, or access code' })
  update(@Body() dto: UpdatePrivateLetterDto) {
    return this.lettersService.updateCmsLetter('default', dto);
  }

  @Post('default/revoke')
  @RequirePermission('LETTER', 'UPDATE')
  @ApiOperation({ summary: 'Revoke all active recipient letter access tokens' })
  revokeAll() {
    return this.lettersService.revokeRecipientSessions('default');
  }

  @Post('default/audio')
  @RequirePermission('LETTER', 'UPDATE')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_LETTER_AUDIO_BYTES },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
      required: ['file'],
    },
  })
  @ApiOperation({ summary: 'Upload private MP3 track for the letter' })
  uploadAudio(@UploadedFile() file: UploadedAudioFile | undefined) {
    if (!file) {
      throw new BadRequestException('File audio MP3 wajib diunggah.');
    }
    return this.lettersService.uploadPrivateAudio('default', file);
  }

  @Get('default/audio')
  @RequirePermission('LETTER', 'DETAIL')
  @ApiOperation({ summary: 'Preview private letter MP3 track from CMS' })
  async previewAudio(@Req() req: Request, @Res() res: Response) {
    const detail = await this.lettersService.getCmsLetterDetail('default');
    if (!detail.hasAudio) {
      res.status(404).json({ ok: false, message: 'File lagu tidak ditemukan.' });
      return;
    }
    // Reuse service resolution safely via token-free admin lookup
    const pathResolved = await this.lettersService.resolveAudioForAdmin('default');
    await streamPrivateAudioFile(pathResolved, req, res);
  }
}
