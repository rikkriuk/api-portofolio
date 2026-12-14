import { Optional } from 'sequelize';
import { Column, DataType, Model, Table } from 'sequelize-typescript';
import { ContactStatus } from './contact.contract';

interface ContactInquiryAttributes {
  id: string;
  name: string;
  email: string;
  description: string | null;
  status: ContactStatus;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

type ContactInquiryCreationAttributes = Optional<
  ContactInquiryAttributes,
  | 'id'
  | 'description'
  | 'status'
  | 'ipAddress'
  | 'userAgent'
  | 'createdAt'
  | 'updatedAt'
  | 'deletedAt'
>;

@Table({
  tableName: 'contact_inquiries',
  paranoid: true,
})
export class ContactInquiry extends Model<
  ContactInquiryAttributes,
  ContactInquiryCreationAttributes
> {
  @Column({
    type: DataType.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: DataType.UUIDV4,
  })
  declare id: string;

  @Column({
    type: DataType.STRING(120),
    allowNull: false,
  })
  declare name: string;

  @Column({
    type: DataType.STRING(180),
    allowNull: false,
  })
  declare email: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare description: string | null;

  @Column({
    type: DataType.ENUM(...Object.values(ContactStatus)),
    allowNull: false,
    defaultValue: ContactStatus.NEW,
  })
  declare status: ContactStatus;

  @Column({
    type: DataType.STRING(64),
    allowNull: true,
  })
  declare ipAddress: string | null;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  declare userAgent: string | null;
}
