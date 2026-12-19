import type { Request, Response } from 'express';
import * as fs from 'node:fs';
import * as fsp from 'node:fs/promises';

export async function streamPrivateAudioFile(
  filePath: string,
  req: Request,
  res: Response,
): Promise<void> {
  const stat = await fsp.stat(filePath);
  res.setHeader(
    'Cache-Control',
    'no-store, no-cache, must-revalidate, private',
  );
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const range = req.headers.range;
  if (!range || !range.startsWith('bytes=')) {
    res.writeHead(200, {
      'Content-Length': stat.size,
      'Content-Type': 'audio/mpeg',
      'Accept-Ranges': 'bytes',
    });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  const parts = range.replace(/^bytes=/, '').split('-');
  const start = Math.max(0, Number.parseInt(parts[0], 10) || 0);
  const rawEnd = parts[1] ? Number.parseInt(parts[1], 10) : stat.size - 1;
  const end = Math.min(
    stat.size - 1,
    Number.isFinite(rawEnd) ? rawEnd : stat.size - 1,
  );
  if (start > end || start >= stat.size) {
    res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
    res.end();
    return;
  }

  const chunkSize = end - start + 1;
  res.writeHead(206, {
    'Content-Range': `bytes ${start}-${end}/${stat.size}`,
    'Accept-Ranges': 'bytes',
    'Content-Length': chunkSize,
    'Content-Type': 'audio/mpeg',
  });
  fs.createReadStream(filePath, { start, end }).pipe(res);
}
