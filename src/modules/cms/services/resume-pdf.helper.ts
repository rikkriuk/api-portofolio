import {
  BadGatewayException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

const MAX_PDF_BYTES = 20 * 1024 * 1024;
const PDF_FETCH_TIMEOUT_MS = 15000;

function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.local') ||
    host === '::1' ||
    host.startsWith('fe80:') ||
    host.startsWith('fc') ||
    host.startsWith('fd')
  ) {
    return true;
  }

  const ipv4Parts = host.split('.').map((p) => Number(p));
  if (
    ipv4Parts.length === 4 &&
    ipv4Parts.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)
  ) {
    const [a, b] = ipv4Parts;
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }

  return false;
}

export function resolveResumePdfSource(
  profile: {
    pdfUrl?: string | null;
    resume?: { id?: Record<string, any>; en?: Record<string, any> } | null;
  } | null,
  locale?: string,
): string {
  const preferEn = locale?.toLowerCase() === 'en';
  const primaryLocaleUrl = preferEn
    ? profile?.resume?.en?.pdfUrl
    : profile?.resume?.id?.pdfUrl;
  const fallbackLocaleUrl = preferEn
    ? profile?.resume?.id?.pdfUrl
    : profile?.resume?.en?.pdfUrl;

  for (const candidate of [
    primaryLocaleUrl,
    profile?.pdfUrl,
    fallbackLocaleUrl,
  ]) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }

  throw new NotFoundException('Link resume PDF belum dikonfigurasi di CMS.');
}

export function toDirectPdfExportUrl(rawUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new BadRequestException('URL resume PDF tidak valid.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new BadRequestException('Protokol URL resume harus HTTP/HTTPS.');
  }
  if (isPrivateOrLocalHostname(parsed.hostname)) {
    throw new BadRequestException('Host URL resume tidak diizinkan.');
  }

  const docsMatch =
    parsed.hostname === 'docs.google.com'
      ? parsed.pathname.match(/\/document\/d\/([a-zA-Z0-9_-]+)/)
      : null;
  if (docsMatch) {
    return `https://docs.google.com/document/d/${docsMatch[1]}/export?format=pdf`;
  }

  const driveMatch =
    parsed.hostname === 'drive.google.com'
      ? parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)
      : null;
  if (driveMatch) {
    return `https://drive.google.com/uc?export=download&id=${driveMatch[1]}`;
  }

  return parsed.toString();
}

export function buildSafeResumeFilename(fullName?: string | null): string {
  const cleaned = (fullName || '')
    .trim()
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return cleaned ? `CV-${cleaned}.pdf` : 'CV-Resume.pdf';
}

export async function fetchValidatedPdfBuffer(exportUrl: string): Promise<Buffer> {
  let response: Response;
  try {
    response = await fetch(exportUrl, {
      redirect: 'follow',
      signal: AbortSignal.timeout(PDF_FETCH_TIMEOUT_MS),
      headers: {
        'User-Agent': 'api-portofolio-resume-downloader/1.0',
      },
    });
  } catch {
    throw new BadGatewayException(
      'Gagal mengunduh file PDF dari sumber dokumen.',
    );
  }

  if (!response.ok) {
    throw new BadGatewayException(
      `Sumber dokumen mengembalikan status HTTP ${response.status}.`,
    );
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (
    buffer.length === 0 ||
    buffer.length > MAX_PDF_BYTES ||
    buffer.subarray(0, 5).toString('ascii') !== '%PDF-'
  ) {
    throw new BadGatewayException(
      'Dokumen tidak menghasilkan file PDF yang valid. Pastikan Google Docs bersifat publik (Viewer).',
    );
  }

  return buffer;
}
