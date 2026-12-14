import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'portfolio_certificates',
  paranoid: true,
})
export class PortfolioCertificate extends Model {
  @Column({
    type: DataType.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: DataType.UUIDV4,
  })
  declare id: string;

  @Column({
    type: DataType.STRING(200),
    allowNull: false,
  })
  declare name: string;

  @Column({
    type: DataType.STRING(140),
    allowNull: false,
  })
  declare issuer: string;

  @Column({
    type: DataType.STRING(60),
    allowNull: false,
  })
  declare category: string;

  @Column({
    type: DataType.STRING(140),
    allowNull: false,
  })
  declare credentialId: string;

  @Column({
    type: DataType.STRING(500),
    allowNull: false,
  })
  declare url: string;

  @Column({
    type: DataType.STRING(500),
    allowNull: true,
  })
  declare previewEmbedUrl: string | null;

  @Column({
    type: DataType.STRING(80),
    allowNull: false,
    defaultValue: 'bg-white',
  })
  declare bg: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  declare sortOrder: number;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  declare isActive: boolean;
}
