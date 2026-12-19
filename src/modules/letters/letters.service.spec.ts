import { ForbiddenException, HttpException } from '@nestjs/common';
import {
  encryptLetterPayload,
  hashLetterAccessCode,
  hashLetterName,
} from './letter-crypto.helper';
import { LettersService } from './letters.service';

describe('LettersService (Private Security & Access Gate)', () => {
  const prevEnv = { ...process.env };

  beforeEach(() => {
    process.env.JWT_SECRET = 'test-jwt-secret-must-be-at-least-32-chars!!';
    process.env.LETTER_ENCRYPTION_KEY =
      'test-letter-enc-key-at-least-32-chars!!';
  });

  afterEach(() => {
    process.env = { ...prevEnv };
  });

  function createStoredRecord(overrides: Record<string, any> = {}) {
    const encKey = process.env.LETTER_ENCRYPTION_KEY!;
    const payload = {
      recipientName: 'Jane Doe',
      title: 'Note Title',
      kicker: 'Sample Kicker',
      stampText: 'PRIVATE',
      closingSign: '— Author',
      outroText: 'Sample Outro',
      authorInitial: 'A',
      postmark: { top: 'SENT', big: '01 Jan', bottom: '2026' },
      song: { title: 'Sample Song', artist: 'Sample Artist' },
      moments: [{ time: '2023', paragraphs: ['Paragraf ==rahasia==.'] }],
    };

    const record: any = {
      id: 'letter-uuid-1',
      slug: 'default',
      isActive: true,
      notifyTelegram: false,
      recipientNameHash: hashLetterName('  jane   DOE ', encKey),
      accessCodeHash: hashLetterAccessCode('112233'),
      encryptedPayload: encryptLetterPayload(payload, encKey),
      audioFilename: null,
      tokenVersion: 1,
      accessCount: 0,
      lastAccessedAt: null,
      save: jest.fn().mockImplementation(async function (this: any) {
        return this;
      }),
      ...overrides,
    };
    return record;
  }

  it('enforces 2-step name + PIN verification and issues revocable scoped token', async () => {
    const record = createStoredRecord();
    const letterModel: any = {
      findOne: jest.fn().mockResolvedValue(record),
      findByPk: jest.fn().mockResolvedValue(record),
      create: jest.fn(),
    };
    const service = new LettersService(letterModel);

    const wrongName = await service.verifyAccess(
      { name: 'Someone Else' },
      { ip: '1.2.3.4', userAgent: 'Jest' },
    );
    expect(wrongName.statusCode).toBe(401);
    expect(wrongName.body.ok).toBe(false);

    const step1 = await service.verifyAccess(
      { name: '  JANE  doe ' },
      { ip: '1.2.3.4', userAgent: 'Jest' },
    );
    expect(step1.statusCode).toBe(200);
    expect(step1.body).toEqual({
      ok: false,
      nameValid: true,
      requiresCode: true,
    });

    const wrongPin = await service.verifyAccess(
      { name: 'Jane Doe', code: '000000' },
      { ip: '1.2.3.4', userAgent: 'Jest' },
    );
    expect(wrongPin.statusCode).toBe(401);

    const step2 = await service.verifyAccess(
      { name: 'Jane Doe', code: '112233' },
      { ip: '1.2.3.4', userAgent: 'Jest' },
    );
    expect(step2.statusCode).toBe(200);
    expect(step2.body.ok).toBe(true);
    expect(typeof step2.body.token).toBe('string');

    const authed = await service.authenticateRecipientToken(step2.body.token!);
    expect(authed?.id).toBe('letter-uuid-1');

    const content = service.getVerifiedContent(authed!);
    expect(content.recipientName).toBe('Jane Doe');
    expect(content.moments[0].paragraphs[0]).toContain('==rahasia==');

    // Revoking sessions increments tokenVersion and invalidates old token immediately
    await service.revokeRecipientSessions('default');
    expect(record.tokenVersion).toBe(2);
    const afterRevoke = await service.authenticateRecipientToken(
      step2.body.token!,
    );
    expect(afterRevoke).toBeNull();
  });

  it('rejects recipient access when letter is locked and blocks brute force after 10 failures', async () => {
    const lockedRecord = createStoredRecord({ isActive: false });
    const letterModel: any = {
      findOne: jest.fn().mockResolvedValue(lockedRecord),
      findByPk: jest.fn().mockResolvedValue(lockedRecord),
    };
    const service = new LettersService(letterModel);

    await expect(
      service.verifyAccess(
        { name: 'Jane Doe', code: '112233' },
        { ip: '9.9.9.9', userAgent: 'Jest' },
      ),
    ).rejects.toThrow(ForbiddenException);

    const activeRecord = createStoredRecord({ isActive: true });
    letterModel.findOne.mockResolvedValue(activeRecord);

    for (let i = 0; i < 10; i++) {
      const res = await service.verifyAccess(
        { name: 'Jane Doe', code: `wrong-${i}` },
        { ip: '8.8.8.8', userAgent: 'Jest' },
      );
      expect(res.statusCode).toBe(401);
    }

    await expect(
      service.verifyAccess(
        { name: 'Jane Doe', code: '112233' },
        { ip: '8.8.8.8', userAgent: 'Jest' },
      ),
    ).rejects.toThrow(HttpException);
  });

  it('never exposes accessCodeHash or recipientNameHash in CMS detail and rejects non-MP3 uploads', async () => {
    const record = createStoredRecord();
    const letterModel: any = {
      findOne: jest.fn().mockResolvedValue(record),
    };
    const service = new LettersService(letterModel);

    const detail = await service.getCmsLetterDetail('default');
    expect(detail.hasAccessCode).toBe(true);
    expect(detail.theme).toBe('rose-moon');
    expect(detail.recipientName).toBe('Jane Doe');
    expect((detail as any).accessCodeHash).toBeUndefined();
    expect((detail as any).recipientNameHash).toBeUndefined();
    expect((detail as any).encryptedPayload).toBeUndefined();

    const updated = await service.updateCmsLetter('default', {
      theme: 'midnight-vinyl',
    });
    expect(updated.theme).toBe('midnight-vinyl');
    expect(service.getVerifiedContent(record).theme).toBe('midnight-vinyl');

    await expect(
      service.uploadPrivateAudio('default', {
        buffer: Buffer.from('not-an-mp3'),
        mimetype: 'audio/mpeg',
        size: 10,
      }),
    ).rejects.toThrow();
  });
});
