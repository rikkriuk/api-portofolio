import {
  BadRequestException,
  Controller,
  Post,
  Query,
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
import { LibAuthGuard, RequireAnyPermission } from '@rikkriuk/libs-auth';
import {
  MAX_IMAGE_SIZE_BYTES,
  SupabaseStorageService,
  type UploadedImageFile,
} from '../../storage/supabase-storage.service';

@ApiTags('CMS Upload')
@ApiBearerAuth()
@UseGuards(LibAuthGuard)
@Controller('v1/cms/upload')
export class CmsUploadController {
  constructor(private readonly storageService: SupabaseStorageService) {}

  @Post('image')
  @RequireAnyPermission(
    { resource: 'SITE_PROFILE', action: 'UPDATE' },
    { resource: 'PROJECT', action: 'CREATE' },
    { resource: 'PROJECT', action: 'UPDATE' },
    { resource: 'SKILL', action: 'CREATE' },
    { resource: 'SKILL', action: 'UPDATE' },
    { resource: 'EXPERIENCE', action: 'CREATE' },
    { resource: 'EXPERIENCE', action: 'UPDATE' },
    { resource: 'CERTIFICATE', action: 'CREATE' },
    { resource: 'CERTIFICATE', action: 'UPDATE' },
  )
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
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
  @ApiOperation({ summary: 'Upload image to Supabase Storage and return public URL' })
  async uploadImage(
    @UploadedFile() file: UploadedImageFile | undefined,
    @Query('folder') folder = 'general',
  ) {
    if (!file) {
      throw new BadRequestException('File gambar wajib diunggah.');
    }
    const url = await this.storageService.uploadPortfolioImage(folder, file);
    return { url };
  }
}
