import {
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  MAX_IMAGE_SIZE_BYTES,
  SupabaseStorageService,
} from './supabase-storage.service';

describe('SupabaseStorageService', () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_SECRET_KEY = 'sb_secret_test_key';
    process.env.SUPABASE_STORAGE_BUCKET = 'rikkriuk.store';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('rejects invalid magic bytes or oversized images', async () => {
    const service = new SupabaseStorageService();
    const fakePng = Buffer.from('not-a-real-png');

    await expect(
      service.uploadPortfolioImage('profile', {
        buffer: fakePng,
        mimetype: 'image/png',
        size: fakePng.length,
      }),
    ).rejects.toThrow(BadRequestException);

    const validHeader = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0]);
    await expect(
      service.uploadPortfolioImage('profile', {
        buffer: validHeader,
        mimetype: 'image/png',
        size: MAX_IMAGE_SIZE_BYTES + 1,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws ServiceUnavailableException when Supabase env is missing', async () => {
    delete process.env.SUPABASE_SECRET_KEY;
    const service = new SupabaseStorageService();
    const pngBuffer = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

    await expect(
      service.uploadPortfolioImage('projects', {
        buffer: pngBuffer,
        mimetype: 'image/png',
        size: pngBuffer.length,
      }),
    ).rejects.toThrow(ServiceUnavailableException);
  });

  it('uploads valid PNG image and returns public Supabase URL', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 200 });
    global.fetch = fetchMock as any;

    const service = new SupabaseStorageService();
    const pngBuffer = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 1, 2]);
    const url = await service.uploadPortfolioImage('profile', {
      buffer: pngBuffer,
      mimetype: 'image/png',
      size: pngBuffer.length,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [requestUrl, requestInit] = fetchMock.mock.calls[0];
    expect(requestUrl).toMatch(
      /^https:\/\/example\.supabase\.co\/storage\/v1\/object\/rikkriuk\.store\/portfolio\/profile\/.+\.png$/,
    );
    expect(requestInit.method).toBe('POST');
    expect(url).toMatch(
      /^https:\/\/example\.supabase\.co\/storage\/v1\/object\/public\/rikkriuk\.store\/portfolio\/profile\/.+\.png$/,
    );
  });

  it('uploads valid SVG image and returns public Supabase URL', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 200 });
    global.fetch = fetchMock as any;

    const service = new SupabaseStorageService();
    const svgBuffer = Buffer.from(
      '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>',
      'utf8',
    );
    const url = await service.uploadPortfolioImage('skills', {
      buffer: svgBuffer,
      mimetype: 'image/svg+xml; charset=utf-8',
      size: svgBuffer.length,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [requestUrl, requestInit] = fetchMock.mock.calls[0];
    expect(requestUrl).toMatch(
      /^https:\/\/example\.supabase\.co\/storage\/v1\/object\/rikkriuk\.store\/portfolio\/skills\/.+\.svg$/,
    );
    expect(requestInit.headers['Content-Type']).toBe('image/svg+xml');
    expect(url).toMatch(
      /^https:\/\/example\.supabase\.co\/storage\/v1\/object\/public\/rikkriuk\.store\/portfolio\/skills\/.+\.svg$/,
    );

    const genericMimeUrl = await service.uploadPortfolioImage('skills', {
      buffer: svgBuffer,
      mimetype: 'application/octet-stream',
      size: svgBuffer.length,
      originalname: 'react.svg',
    });
    expect(genericMimeUrl).toMatch(/\.svg$/);
  });

  it('rejects non-SVG or unsafe XSS payloads inside SVG uploads', async () => {
    const service = new SupabaseStorageService();
    const scriptSvg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
      'utf8',
    );
    const handlerSvg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>',
      'utf8',
    );
    const plainText = Buffer.from('not an svg image', 'utf8');

    for (const payload of [scriptSvg, handlerSvg, plainText]) {
      await expect(
        service.uploadPortfolioImage('skills', {
          buffer: payload,
          mimetype: 'image/svg+xml',
          size: payload.length,
        }),
      ).rejects.toThrow(BadRequestException);
    }
  });

  it('surfaces ENOTFOUND DNS failures clearly', async () => {
    const dnsError = Object.assign(new TypeError('fetch failed'), {
      cause: Object.assign(new Error('getaddrinfo ENOTFOUND missing.supabase.co'), {
        code: 'ENOTFOUND',
        hostname: 'missing.supabase.co',
      }),
    });
    global.fetch = jest.fn().mockRejectedValue(dnsError) as any;

    const service = new SupabaseStorageService();
    const pngBuffer = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

    await expect(
      service.uploadPortfolioImage('profile', {
        buffer: pngBuffer,
        mimetype: 'image/png',
        size: pngBuffer.length,
      }),
    ).rejects.toThrow(/ENOTFOUND/);
  });

  it('throws BadRequestException when Supabase rejects MIME type (HTTP 415)', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 415,
      text: jest.fn().mockResolvedValue('{"error":"mime type image/svg+xml is not supported"}'),
    }) as any;

    const service = new SupabaseStorageService();
    const svgBuffer = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0"/></svg>',
      'utf8',
    );

    await expect(
      service.uploadPortfolioImage('skills', {
        buffer: svgBuffer,
        mimetype: 'image/svg+xml',
        size: svgBuffer.length,
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
