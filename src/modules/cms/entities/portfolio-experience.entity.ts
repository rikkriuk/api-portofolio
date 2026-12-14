import { Column, DataType, Model, Table } from 'sequelize-typescript';

export interface ExperienceRoleItem {
  positionId: string;
  nameId: string;
  descriptionId: string;
  positionEn: string;
  nameEn: string;
  descriptionEn: string;
  startAt: number;
  endAt: number;
  isOngoing: boolean;
}

@Table({
  tableName: 'portfolio_experiences',
  paranoid: true,
})
export class PortfolioExperience extends Model {
  @Column({
    type: DataType.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: DataType.UUIDV4,
  })
  declare id: string;

  @Column({
    type: DataType.STRING(180),
    allowNull: false,
  })
  declare companyName: string;

  @Column({
    type: DataType.STRING(30),
    allowNull: false,
  })
  declare shortCode: string;

  @Column({
    type: DataType.STRING(500),
    allowNull: true,
  })
  declare logoUrl: string | null;

  @Column({
    type: DataType.STRING(180),
    allowNull: false,
  })
  declare addressId: string;

  @Column({
    type: DataType.STRING(180),
    allowNull: false,
  })
  declare addressEn: string;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: [],
  })
  declare roles: ExperienceRoleItem[];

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
