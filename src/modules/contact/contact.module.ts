import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ContactInquiry } from './contact-inquiry.entity';
import { ContactNotifyService } from './contact-notify.service';
import { ContactService } from './contact.service';
import { ContactController } from './controllers/contact.controller';
import { PublicContactController } from './controllers/public-contact.controller';

@Module({
  imports: [SequelizeModule.forFeature([ContactInquiry])],
  controllers: [PublicContactController, ContactController],
  providers: [ContactService, ContactNotifyService],
  exports: [ContactService, SequelizeModule],
})
export class ContactModule {}
