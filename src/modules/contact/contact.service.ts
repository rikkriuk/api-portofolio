import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import type { FindAllResult } from '../../common/contracts/default-find-all.contract';
import { ContactInquiry } from './contact-inquiry.entity';
import { ContactNotifyService } from './contact-notify.service';
import {
  ContactStatus,
  type CreateContactDto,
  type ListContactDto,
  type UpdateContactStatusDto,
} from './contact.contract';

@Injectable()
export class ContactService {
  constructor(
    @InjectModel(ContactInquiry)
    private readonly inquiryModel: typeof ContactInquiry,
    private readonly notifyService: ContactNotifyService,
  ) {}

  async create(
    dto: CreateContactDto,
    meta: { ipAddress?: string | null; userAgent?: string | null } = {},
  ) {
    const inquiry = await this.inquiryModel.create({
      name: dto.name.trim(),
      email: dto.email.trim().toLowerCase(),
      description: dto.description?.trim() || null,
      status: ContactStatus.NEW,
      ipAddress: meta.ipAddress?.slice(0, 64) || null,
      userAgent: meta.userAgent?.slice(0, 255) || null,
    });

    await this.notifyService.notifyNewInquiry({
      name: inquiry.name,
      email: inquiry.email,
      description: inquiry.description,
    });

    return {
      id: inquiry.id,
      name: inquiry.name,
      email: inquiry.email,
      status: inquiry.status,
      createdAt: inquiry.createdAt,
    };
  }

  async findAll(query: ListContactDto): Promise<FindAllResult<ContactInquiry>> {
    const where = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.search
        ? {
            [Op.or]: [
              { name: { [Op.iLike]: `%${query.search}%` } },
              { email: { [Op.iLike]: `%${query.search}%` } },
              { description: { [Op.iLike]: `%${query.search}%` } },
            ],
          }
        : {}),
    };

    const { rows, count } = await this.inquiryModel.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: query.limit,
      offset: query.offset,
    });

    return {
      items: rows,
      total: count,
      limit: query.limit,
      offset: query.offset,
    };
  }

  async updateStatus(id: string, dto: UpdateContactStatusDto) {
    const inquiry = await this.inquiryModel.findByPk(id);
    if (!inquiry) {
      throw new NotFoundException('Contact inquiry not found');
    }
    inquiry.status = dto.status;
    return inquiry.save();
  }

  async softDelete(id: string) {
    const inquiry = await this.inquiryModel.findByPk(id);
    if (!inquiry) {
      throw new NotFoundException('Contact inquiry not found');
    }
    await inquiry.destroy();
    return { message: 'Contact inquiry deleted successfully' };
  }
}
