import { NotFoundException } from '@nestjs/common';
import { ContactStatus } from './contact.contract';
import { ContactService } from './contact.service';

describe('ContactService', () => {
  it('normalizes input, persists inquiry, and sends notification', async () => {
    const inquiryModel: any = {
      create: jest.fn(async (input) => ({
        id: 'inq-1',
        ...input,
        createdAt: new Date('2026-12-13T10:00:00Z'),
      })),
      findAndCountAll: jest.fn(),
      findByPk: jest.fn(),
    };
    const notifyService: any = {
      notifyNewInquiry: jest.fn().mockResolvedValue(undefined),
    };

    const service = new ContactService(inquiryModel, notifyService);
    const created = await service.create(
      {
        name: '  Riki Ridwan  ',
        email: '  RIKI@EXAMPLE.COM ',
        description: '  Project brief ',
      },
      { ipAddress: '127.0.0.1' },
    );

    expect(inquiryModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Riki Ridwan',
        email: 'riki@example.com',
        description: 'Project brief',
        status: ContactStatus.NEW,
        ipAddress: '127.0.0.1',
      }),
    );
    expect(notifyService.notifyNewInquiry).toHaveBeenCalledTimes(1);
    expect(created.id).toBe('inq-1');
  });

  it('throws NotFoundException when updating missing inquiry', async () => {
    const inquiryModel: any = {
      findByPk: jest.fn().mockResolvedValue(null),
    };
    const notifyService: any = { notifyNewInquiry: jest.fn() };
    const service = new ContactService(inquiryModel, notifyService);

    await expect(
      service.updateStatus('missing-id', { status: ContactStatus.READ }),
    ).rejects.toThrow(NotFoundException);
  });
});
