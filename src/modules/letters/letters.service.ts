import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import {
  decryptLetterPayload,
  encryptLetterPayload,
  hashLetterAccessCode,
  hashLetterName,
  signLetterToken,
  verifyLetterAccessCode,
  verifyLetterName,
  verifyLetterToken,
} from './letter-crypto.helper';
import {
  LETTER_THEMES,
  type LetterTheme,
  type UpdatePrivateLetterDto,
  type VerifyLetterAccessDto,
} from './letters.contract';
import { PortfolioLetter } from './portfolio-letter.entity';

export interface DecryptedLetterPayload {
  theme: LetterTheme;
  recipientName: string;
  title: string;
  kicker: string;
  stampText: string;
  closingSign: string;
  outroText: string;
  authorInitial: string;
  postmark: {
    top: string;
    big: string;
    bottom: string;
  };
  song: {
    title: string;
    artist: string;
  } | null;
  moments: Array<{
    time: string | null;
    paragraphs: string[];
    isClosing?: boolean;
  }>;
}

export type UploadedAudioFile = {
  buffer: Buffer;
  mimetype: string;
  size: number;
  originalname?: string;
};

export const MAX_LETTER_AUDIO_BYTES = 20 * 1024 * 1024;
const FAILED_ATTEMPT_WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 10;

function isValidMp3Buffer(buffer: Buffer): boolean {
  if (buffer.length < 4) return false;
  // ID3v2 header ("ID3")
  if (buffer[0] === 0x49 && buffer[1] === 0x44 && buffer[2] === 0x33) {
    return true;
  }
  // Raw MPEG frame sync (11 set bits)
  if (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0) {
    return true;
  }
  return false;
}

function buildDefaultPayload(): DecryptedLetterPayload {
  return {
    theme: 'rose-moon',
    recipientName: '',
    title: '',
    kicker: '',
    stampText: '',
    closingSign: '',
    outroText: '',
    authorInitial: '',
    postmark: {
      top: '',
      big: '',
      bottom: '',
    },
    song: {
      title: '',
      artist: '',
    },
    moments: [],
  };
}

function normalizeSlug(slug?: string): string {
  const cleaned = String(slug || 'default')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '');
  return cleaned || 'default';
}

@Injectable()
export class LettersService {
  private readonly logger = new Logger(LettersService.name);
  private readonly failedAttempts = new Map<
    string,
    { count: number; resetAt: number }
  >();

  constructor(
    @InjectModel(PortfolioLetter)
    private readonly letterModel: typeof PortfolioLetter,
  ) {}

  private getEncryptionKey(): string {
    const key =
      process.env.LETTER_ENCRYPTION_KEY?.trim() ||
      process.env.JWT_SECRET?.trim();
    if (key) return key;
    if (process.env.NODE_ENV === 'production') {
      throw new ServiceUnavailableException(
        'Konfigurasi enkripsi server belum disetel.',
      );
    }
    return 'local-dev-jwt-secret-key-min-32-chars!!';
  }

  private getTokenSecret(): string {
    const secret = process.env.JWT_SECRET?.trim();
    if (secret) return secret;
    if (process.env.NODE_ENV === 'production') {
      throw new ServiceUnavailableException(
        'Konfigurasi token server belum disetel.',
      );
    }
    return 'local-dev-jwt-secret-key-min-32-chars!!';
  }

  private getTokenTtlSeconds(): number {
    const mins = Number(process.env.LETTER_TOKEN_TTL_MINUTES ?? 60);
    return Number.isFinite(mins) && mins > 0 ? Math.round(mins * 60) : 3600;
  }

  private getPrivateAudioDir(): string {
    const envDir = process.env.PRIVATE_ASSETS_DIR?.trim();
    if (envDir) {
      return path.resolve(envDir, 'letters');
    }
    return path.resolve(process.cwd(), 'private-assets', 'letters');
  }

  private safelyDecrypt(record: PortfolioLetter): DecryptedLetterPayload {
    const fallback = buildDefaultPayload();
    if (!record.encryptedPayload) return fallback;
    try {
      const parsed = decryptLetterPayload<Partial<DecryptedLetterPayload>>(
        record.encryptedPayload,
        this.getEncryptionKey(),
      );
      const validTheme =
        parsed.theme && LETTER_THEMES.includes(parsed.theme)
          ? parsed.theme
          : fallback.theme;
      return {
        ...fallback,
        ...parsed,
        theme: validTheme,
        postmark: {
          ...fallback.postmark,
          ...(parsed.postmark || {}),
        },
        song:
          parsed.song === null
            ? null
            : {
                title: parsed.song?.title || '',
                artist: parsed.song?.artist || '',
              },
        moments: Array.isArray(parsed.moments) ? parsed.moments : [],
      };
    } catch (error) {
      this.logger.error(
        `Failed to decrypt letter payload for slug=${record.slug}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      throw new ServiceUnavailableException(
        'Gagal mendekripsi arsip surat pribadi.',
      );
    }
  }

  private checkFailedAttemptCooldown(ipKey: string): void {
    const now = Date.now();
    const bucket = this.failedAttempts.get(ipKey);
    if (!bucket) return;
    if (bucket.resetAt <= now) {
      this.failedAttempts.delete(ipKey);
      return;
    }
    if (bucket.count >= MAX_FAILED_ATTEMPTS) {
      const remainingSec = Math.max(
        1,
        Math.ceil((bucket.resetAt - now) / 1000),
      );
      const mins = Math.floor(remainingSec / 60);
      const secs = remainingSec % 60;
      const waitMsg = mins ? `${mins} menit ${secs} detik` : `${secs} detik`;
      throw new HttpException(
        {
          ok: false,
          message: `Terlalu banyak percobaan gagal. Coba lagi dalam ${waitMsg}.`,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  private recordFailedAttempt(ipKey: string): void {
    const now = Date.now();
    const existing = this.failedAttempts.get(ipKey);
    if (!existing || existing.resetAt <= now) {
      this.failedAttempts.set(ipKey, {
        count: 1,
        resetAt: now + FAILED_ATTEMPT_WINDOW_MS,
      });
      return;
    }
    existing.count += 1;
  }

  private clearFailedAttempts(ipKey: string): void {
    this.failedAttempts.delete(ipKey);
  }

  async verifyAccess(
    dto: VerifyLetterAccessDto,
    meta: { ip: string; userAgent: string },
  ) {
    const slug = normalizeSlug(dto.slug);
    const rateKey = `${slug}:${meta.ip || 'unknown'}`;
    this.checkFailedAttemptCooldown(rateKey);

    const record = await this.letterModel.findOne({ where: { slug } });
    if (!record || !record.recipientNameHash || !record.accessCodeHash) {
      throw new ServiceUnavailableException(
        'Surat belum dikonfigurasi oleh pemilik.',
      );
    }

    if (!record.isActive) {
      throw new ForbiddenException('Akses surat sedang dikunci oleh pemilik.');
    }

    const encryptionKey = this.getEncryptionKey();
    const nameMatches = verifyLetterName(
      dto.name,
      record.recipientNameHash,
      encryptionKey,
    );

    if (!nameMatches) {
      this.recordFailedAttempt(rateKey);
      return {
        statusCode: HttpStatus.UNAUTHORIZED,
        body: {
          ok: false,
          message: 'Nama lengkap belum cocok, coba lagi ya.',
        },
      };
    }

    const code = (dto.code || '').trim();
    if (!code) {
      return {
        statusCode: HttpStatus.OK,
        body: {
          ok: false,
          nameValid: true,
          requiresCode: true,
        },
      };
    }

    const codeMatches = verifyLetterAccessCode(code, record.accessCodeHash);
    if (!codeMatches) {
      this.recordFailedAttempt(rateKey);
      return {
        statusCode: HttpStatus.UNAUTHORIZED,
        body: {
          ok: false,
          message: 'PIN akses salah, coba lagi ya.',
        },
      };
    }

    this.clearFailedAttempts(rateKey);
    const ttlSeconds = this.getTokenTtlSeconds();
    const token = signLetterToken(
      {
        letterId: record.id,
        slug: record.slug,
        tokenVersion: record.tokenVersion,
      },
      this.getTokenSecret(),
      ttlSeconds,
    );

    record.accessCount = (record.accessCount || 0) + 1;
    record.lastAccessedAt = new Date();
    await record.save();

    if (record.notifyTelegram) {
      void this.sendTelegramLoginAlert(meta);
    }

    return {
      statusCode: HttpStatus.OK,
      body: {
        ok: true,
        token,
        expiresInMinutes: Math.round(ttlSeconds / 60),
      },
    };
  }

  async authenticateRecipientToken(
    token: string,
  ): Promise<PortfolioLetter | null> {
    const claims = verifyLetterToken(token, this.getTokenSecret());
    if (!claims) return null;

    const record = await this.letterModel.findByPk(claims.sub);
    if (!record || !record.isActive) return null;
    if (record.tokenVersion !== claims.ver) return null;

    return record;
  }

  getVerifiedContent(record: PortfolioLetter) {
    const payload = this.safelyDecrypt(record);
    return {
      ok: true,
      theme: payload.theme,
      recipientName: payload.recipientName,
      title: payload.title,
      kicker: payload.kicker,
      stampText: payload.stampText,
      closingSign: payload.closingSign,
      outroText: payload.outroText,
      authorInitial: payload.authorInitial,
      postmark: payload.postmark,
      song: payload.song,
      moments: payload.moments,
    };
  }

  async resolvePrivateAudioPath(record: PortfolioLetter): Promise<string> {
    const baseDir = this.getPrivateAudioDir();
    if (record.audioFilename) {
      const safeName = path.basename(record.audioFilename);
      const candidate = path.resolve(baseDir, safeName);
      if (candidate.startsWith(baseDir + path.sep)) {
        try {
          await fs.access(candidate);
          return candidate;
        } catch {
          // fall through to env override if configured
        }
      }
    }

    const envAudioPath = process.env.LETTER_AUDIO_PATH?.trim();
    if (envAudioPath) {
      const resolved = path.resolve(envAudioPath);
      try {
        await fs.access(resolved);
        return resolved;
      } catch {
        // not found
      }
    }

    throw new NotFoundException('File lagu tidak ditemukan.');
  }

  // ---- CMS Private Management (RBAC-protected) ----

  private async findOrCreateBySlug(slug = 'default'): Promise<PortfolioLetter> {
    const safeSlug = normalizeSlug(slug);
    const existing = await this.letterModel.findOne({
      where: { slug: safeSlug },
    });
    if (existing) return existing;

    const defaultPayload = buildDefaultPayload();
    return this.letterModel.create({
      slug: safeSlug,
      isActive: true,
      notifyTelegram: true,
      recipientNameHash: '',
      accessCodeHash: '',
      encryptedPayload: encryptLetterPayload(
        defaultPayload,
        this.getEncryptionKey(),
      ),
      audioFilename: null,
      tokenVersion: 1,
      accessCount: 0,
      lastAccessedAt: null,
    });
  }

  async getCmsLetterDetail(slug = 'default') {
    const record = await this.findOrCreateBySlug(slug);
    const payload = this.safelyDecrypt(record);
    let hasAudio = false;
    try {
      await this.resolvePrivateAudioPath(record);
      hasAudio = true;
    } catch {
      hasAudio = false;
    }

    return {
      id: record.id,
      slug: record.slug,
      isActive: record.isActive,
      notifyTelegram: record.notifyTelegram,
      hasAccessCode: Boolean(record.accessCodeHash),
      hasAudio,
      audioFilename: record.audioFilename,
      tokenVersion: record.tokenVersion,
      accessCount: record.accessCount,
      lastAccessedAt: record.lastAccessedAt,
      ...payload,
    };
  }

  async updateCmsLetter(slug = 'default', dto: UpdatePrivateLetterDto) {
    const record = await this.findOrCreateBySlug(slug);
    const current = this.safelyDecrypt(record);
    const encKey = this.getEncryptionKey();

    const nextPayload: DecryptedLetterPayload = {
      theme: dto.theme !== undefined ? dto.theme : current.theme,
      recipientName:
        dto.recipientName !== undefined
          ? dto.recipientName.trim()
          : current.recipientName,
      title: dto.title !== undefined ? dto.title.trim() : current.title,
      kicker: dto.kicker !== undefined ? dto.kicker.trim() : current.kicker,
      stampText:
        dto.stampText !== undefined ? dto.stampText.trim() : current.stampText,
      closingSign:
        dto.closingSign !== undefined
          ? dto.closingSign.trim()
          : current.closingSign,
      outroText:
        dto.outroText !== undefined ? dto.outroText.trim() : current.outroText,
      authorInitial:
        dto.authorInitial !== undefined
          ? dto.authorInitial.trim()
          : current.authorInitial,
      postmark:
        dto.postmark !== undefined
          ? {
              top: dto.postmark.top.trim(),
              big: dto.postmark.big.trim(),
              bottom: dto.postmark.bottom.trim(),
            }
          : current.postmark,
      song:
        dto.song !== undefined
          ? {
              title: dto.song.title.trim(),
              artist: dto.song.artist.trim(),
            }
          : current.song,
      moments:
        dto.moments !== undefined
          ? dto.moments.map((m) => ({
              time: m.time?.trim() || null,
              paragraphs: (m.paragraphs || [])
                .map((p) => p.trim())
                .filter(Boolean),
              ...(m.isClosing ? { isClosing: true } : {}),
            }))
          : current.moments,
    };

    let shouldRotateTokens = false;

    if (dto.recipientName !== undefined) {
      record.recipientNameHash = hashLetterName(
        nextPayload.recipientName,
        encKey,
      );
      shouldRotateTokens = true;
    }

    if (dto.accessCode !== undefined && dto.accessCode.trim().length > 0) {
      record.accessCodeHash = hashLetterAccessCode(dto.accessCode);
      shouldRotateTokens = true;
    }

    if (dto.isActive !== undefined) {
      if (!dto.isActive && record.isActive) {
        shouldRotateTokens = true;
      }
      record.isActive = dto.isActive;
    }

    if (dto.notifyTelegram !== undefined) {
      record.notifyTelegram = dto.notifyTelegram;
    }

    if (shouldRotateTokens) {
      record.tokenVersion = (record.tokenVersion || 1) + 1;
    }

    record.encryptedPayload = encryptLetterPayload(nextPayload, encKey);
    await record.save();

    return this.getCmsLetterDetail(slug);
  }

  async uploadPrivateAudio(slug = 'default', file: UploadedAudioFile) {
    if (
      !file ||
      !file.buffer ||
      file.size <= 0 ||
      file.size > MAX_LETTER_AUDIO_BYTES ||
      !isValidMp3Buffer(file.buffer)
    ) {
      throw new BadRequestException(
        'Unggah file audio MP3 yang valid (maksimal 20 MB).',
      );
    }

    const record = await this.findOrCreateBySlug(slug);
    const dir = this.getPrivateAudioDir();
    await fs.mkdir(dir, { recursive: true });

    const filename = `letter-${record.slug}.mp3`;
    const targetPath = path.resolve(dir, filename);
    await fs.writeFile(targetPath, file.buffer);

    record.audioFilename = filename;
    await record.save();

    return {
      ok: true,
      audioFilename: filename,
      sizeBytes: file.size,
    };
  }

  async resolveAudioForAdmin(slug = 'default'): Promise<string> {
    const record = await this.findOrCreateBySlug(slug);
    return this.resolvePrivateAudioPath(record);
  }

  async revokeRecipientSessions(slug = 'default') {
    const record = await this.findOrCreateBySlug(slug);
    record.tokenVersion = (record.tokenVersion || 1) + 1;
    await record.save();
    return {
      ok: true,
      tokenVersion: record.tokenVersion,
    };
  }

  private async sendTelegramLoginAlert(meta: {
    ip: string;
    userAgent: string;
  }) {
    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
    if (!botToken || !chatId) return;

    const formattedTime = new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
      timeZone: 'Asia/Jakarta',
      timeZoneName: 'short',
    }).format(new Date());

    const text = [
      'Seseorang berhasil ke Latter',
      `IP: ${meta.ip || 'Tidak diketahui'}`,
      `Waktu: ${formattedTime}`,
      `Perangkat: ${(meta.userAgent || 'Tidak diketahui').slice(0, 300)}`,
    ].join('\n');

    try {
      const response = await fetch(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId, text }),
          signal: AbortSignal.timeout(5000),
        },
      );
      if (!response.ok) {
        throw new Error(`Telegram responded with HTTP ${response.status}`);
      }
    } catch (error) {
      this.logger.warn(
        `Failed to send letter Telegram notification: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
