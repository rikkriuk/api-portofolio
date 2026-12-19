import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';

export interface LetterTokenClaims {
  typ: 'letter_access';
  scope: 'letter:read';
  sub: string;
  slug: string;
  ver: number;
  jti: string;
  iat: number;
  exp: number;
}

export function normalizeLetterName(value: string): string {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function deriveAesKey(masterKey: string): Buffer {
  return createHash('sha256').update(masterKey, 'utf8').digest();
}

export function hashLetterName(name: string, masterKey: string): string {
  const normalized = normalizeLetterName(name);
  if (!normalized) return '';
  return createHmac('sha256', deriveAesKey(masterKey))
    .update(normalized, 'utf8')
    .digest('hex');
}

export function verifyLetterName(
  inputName: string,
  expectedHash: string,
  masterKey: string,
): boolean {
  if (!expectedHash) return false;
  const candidateHash = hashLetterName(inputName, masterKey);
  if (!candidateHash || candidateHash.length !== expectedHash.length) {
    return false;
  }
  return timingSafeEqual(
    Buffer.from(candidateHash, 'utf8'),
    Buffer.from(expectedHash, 'utf8'),
  );
}

export function hashLetterAccessCode(code: string): string {
  const trimmed = String(code || '').trim();
  if (!trimmed) return '';
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(trimmed, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyLetterAccessCode(
  inputCode: string,
  storedHash: string,
): boolean {
  const trimmed = String(inputCode || '').trim();
  if (!trimmed || !storedHash) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = scryptSync(trimmed, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export function encryptLetterPayload(
  payload: unknown,
  masterKey: string,
): string {
  const key = deriveAesKey(masterKey);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const plaintext = Buffer.from(JSON.stringify(payload), 'utf8');
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString('base64url')}:${tag.toString('base64url')}:${ciphertext.toString('base64url')}`;
}

export function decryptLetterPayload<T>(
  encoded: string,
  masterKey: string,
): T {
  const parts = String(encoded || '').split(':');
  if (parts.length !== 4 || parts[0] !== 'v1') {
    throw new Error('Encrypted letter payload format is invalid');
  }
  const [, ivB64, tagB64, ctB64] = parts;
  const key = deriveAesKey(masterKey);
  const iv = Buffer.from(ivB64, 'base64url');
  const tag = Buffer.from(tagB64, 'base64url');
  const ct = Buffer.from(ctB64, 'base64url');

  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([decipher.update(ct), decipher.final()]);
  return JSON.parse(plaintext.toString('utf8')) as T;
}

export function signLetterToken(
  params: { letterId: string; slug: string; tokenVersion: number },
  secret: string,
  ttlSeconds: number,
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = Buffer.from(
    JSON.stringify({ alg: 'HS256', typ: 'JWT' }),
    'utf8',
  ).toString('base64url');
  const claims: LetterTokenClaims = {
    typ: 'letter_access',
    scope: 'letter:read',
    sub: params.letterId,
    slug: params.slug,
    ver: params.tokenVersion,
    jti: randomUUID(),
    iat: nowSec,
    exp: nowSec + Math.max(60, ttlSeconds),
  };
  const body = Buffer.from(JSON.stringify(claims), 'utf8').toString(
    'base64url',
  );
  const sig = createHmac('sha256', `letter_access:${secret}`)
    .update(`${header}.${body}`, 'utf8')
    .digest('base64url');
  return `${header}.${body}.${sig}`;
}

export function verifyLetterToken(
  token: string,
  secret: string,
): LetterTokenClaims | null {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  if (!header || !body || !sig) return null;

  const expectedSig = createHmac('sha256', `letter_access:${secret}`)
    .update(`${header}.${body}`, 'utf8')
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8'),
    ) as LetterTokenClaims;
    if (
      parsed.typ !== 'letter_access' ||
      parsed.scope !== 'letter:read' ||
      !parsed.sub ||
      !parsed.slug ||
      typeof parsed.ver !== 'number' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    const nowSec = Math.floor(Date.now() / 1000);
    if (nowSec >= parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
