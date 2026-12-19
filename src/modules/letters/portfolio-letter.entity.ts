import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'portfolio_letters',
  paranoid: true,
})
export class PortfolioLetter extends Model {
  @Column({
    type: DataType.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: DataType.UUIDV4,
  })
  declare id: string;

  @Column({
    type: DataType.STRING(64),
    allowNull: false,
    unique: true,
    defaultValue: 'default',
  })
  declare slug: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  declare isActive: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  declare notifyTelegram: boolean;

  @Column({
    type: DataType.STRING(128),
    allowNull: false,
    defaultValue: '',
  })
  declare recipientNameHash: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    defaultValue: '',
  })
  declare accessCodeHash: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
    defaultValue: '',
  })
  declare encryptedPayload: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  declare audioFilename: string | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 1,
  })
  declare tokenVersion: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  declare accessCount: number;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare lastAccessedAt: Date | null;
}
