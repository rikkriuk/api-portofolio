import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';

export type UploadedImageFile = {
  buffer: Buffer;
  mimetype: string;
  size: number;
  originalname?: string;
};

function isValidSafeSvg(buffer: Buffer): boolean {
  if (buffer.length === 0 || buffer.includes(0)) {
    return false;
  }

  const raw = buffer.toString('utf8').replace(/^\uFEFF/, '').trim();
  if (!raw) {
    return false;
  }

  const withoutProlog = raw
    .replace(/^(?:<\?xml[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[\s\S]*?>|\s)+/i, '')
    .trim();

  if (
    !/^<svg(?:\s|>)/i.test(withoutProlog) ||
    !/<\/svg>(?:\s|<!--[\s\S]*?-->)*$/i.test(withoutProlog)
  ) {
    return false;
  }

  if (
    /(?:<(?:script|foreignObject|iframe|object|embed)\b|<!ENTITY\b)/i.test(raw) ||
    /<[^>]*(?:\s|["'])on[a-z]+\s*=/i.test(raw) ||
    /(?:javascript|vbscript):/i.test(raw) ||
    /data:text\/html/i.test(raw)
  ) {
    return false;
  }

  return true;
}

function resolveNormalizedMime(file: UploadedImageFile): string {
  const rawMime = (file.mimetype || '').split(';')[0].trim().toLowerCase();
  if (
    (rawMime === '' ||
      rawMime === 'application/octet-stream' ||
      rawMime === 'text/plain' ||
      rawMime === 'text/xml' ||
      rawMime === 'application/xml') &&
    file.originalname &&
    /\.svg$/i.test(file.originalname)
  ) {
    return 'image/svg+xml';
  }
  return rawMime;
}

const IMAGE_TYPES = {
  'image/jpeg': {
    extension: 'jpg',
    matches: (buffer: Buffer) =>
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff,
  },
  'image/png': {
    extension: 'png',
    matches: (buffer: Buffer) =>
      buffer.length >= 8 &&
      buffer
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  },
  'image/webp': {
    extension: 'webp',
    matches: (buffer: Buffer) =>
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP',
  },
  'image/gif': {
    extension: 'gif',
    matches: (buffer: Buffer) =>
      buffer.length >= 6 &&
      ['GIF87a', 'GIF89a'].includes(buffer.toString('ascii', 0, 6)),
  },
  'image/svg+xml': {
    extension: 'svg',
    matches: isValidSafeSvg,
  },
} as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

const ALLOWED_FOLDERS = new Set([
  'profile',
  'projects',
  'skills',
  'certificates',
  'companies',
  'general',
]);

@Injectable()
export class SupabaseStorageService {
  private readonly logger = new Logger(SupabaseStorageService.name);

  async uploadPortfolioImage(folder: string, file: UploadedImageFile) {
    const normalizedFolder = ALLOWED_FOLDERS.has(folder) ? folder : 'general';
    return this.upload(`portfolio/${normalizedFolder}`, file);
  }

  private async upload(directory: string, file: UploadedImageFile) {
    const normalizedMime = resolveNormalizedMime(file);
    const imageType = Object.entries(IMAGE_TYPES).find(
      ([mimetype]) => mimetype === normalizedMime,
    )?.[1];
    if (
      !imageType ||
      !file.buffer ||
      file.size <= 0 ||
      file.size > MAX_IMAGE_SIZE_BYTES ||
      file.buffer.length !== file.size ||
      file.buffer.length > MAX_IMAGE_SIZE_BYTES ||
      !imageType.matches(file.buffer)
    ) {
      throw new BadRequestException(
        'Unggah gambar JPEG, PNG, WebP, GIF, atau SVG yang valid dengan ukuran maksimal 5 MB.',
      );
    }

    const { projectUrl, secretKey, bucket } = this.getStorageConfig();
    const objectPath = `${directory}/${randomUUID()}.${imageType.extension}`;
    const encodedPath = objectPath
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/');

    let response: Response;
    try {
      response = await fetch(
        `${projectUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`,
        {
          method: 'POST',
          headers: {
            apikey: secretKey,
            Authorization: `Bearer ${secretKey}`,
            'Content-Type': normalizedMime,
            'cache-control': 'max-age=3600',
            'x-upsert': 'false',
          },
          body: new Blob([new Uint8Array(file.buffer)], {
            type: normalizedMime,
          }),
          signal: AbortSignal.timeout(20_000),
        },
      );
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }
      const cause = error.cause as
        | { code?: string; message?: string; hostname?: string }
        | undefined;
      const causeSummary = cause
        ? ` [cause=${cause.code ?? 'UNKNOWN'}${cause.hostname ? ` host=${cause.hostname}` : ''}: ${cause.message ?? ''}]`
        : '';
      this.logger.error(
        `Supabase Storage request failed.${causeSummary}`,
        error.stack,
      );
      if (cause?.code === 'ENOTFOUND') {
        throw new ServiceUnavailableException(
          `Host Supabase Storage (${cause.hostname ?? projectUrl}) tidak ditemukan / DNS gagal (ENOTFOUND).`,
        );
      }
      throw new ServiceUnavailableException(
        'Tidak dapat mengunggah gambar ke Supabase Storage.',
      );
    }

    if (!response.ok) {
      const errorText =
        typeof response.text === 'function'
          ? await response.text().catch(() => '')
          : '';
      this.logger.error(
        `Supabase Storage returned HTTP ${response.status}${errorText ? `: ${errorText.slice(0, 300)}` : '.'}`,
      );
      if (
        response.status === 415 ||
        errorText.toLowerCase().includes('mime')
      ) {
        throw new BadRequestException(
          `Supabase Storage menolak format ${normalizedMime}. Pastikan Allowed MIME types bucket mengizinkan format ini.`,
        );
      }
      throw new ServiceUnavailableException(
        `Supabase Storage menolak upload gambar (HTTP ${response.status}).`,
      );
    }

    return `${projectUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodedPath}`;
  }

  private getStorageConfig() {
    const projectUrl = process.env.SUPABASE_URL?.replace(/\/+$/, '');
    const secretKey = process.env.SUPABASE_SECRET_KEY;
    const bucket = process.env.SUPABASE_STORAGE_BUCKET;
    if (
      !projectUrl ||
      !secretKey ||
      secretKey.startsWith('replace-') ||
      !bucket
    ) {
      throw new ServiceUnavailableException(
        'Supabase Storage belum dikonfigurasi di environment backend.',
      );
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(projectUrl);
    } catch {
      throw new ServiceUnavailableException(
        'SUPABASE_URL harus berupa URL proyek Supabase yang valid.',
      );
    }
    if (parsedUrl.protocol !== 'https:') {
      throw new ServiceUnavailableException(
        'SUPABASE_URL harus menggunakan HTTPS.',
      );
    }

    return {
      projectUrl: parsedUrl.origin,
      secretKey,
      bucket,
    };
  }
}
