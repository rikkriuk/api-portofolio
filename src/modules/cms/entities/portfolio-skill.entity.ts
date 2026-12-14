import { Column, DataType, Model, Table } from 'sequelize-typescript';

export enum SkillKind {
  TECH = 'TECH',
  SOFT = 'SOFT',
}

@Table({
  tableName: 'portfolio_skills',
  paranoid: true,
})
export class PortfolioSkill extends Model {
  @Column({
    type: DataType.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: DataType.UUIDV4,
  })
  declare id: string;

  @Column({
    type: DataType.ENUM(...Object.values(SkillKind)),
    allowNull: false,
    defaultValue: SkillKind.TECH,
  })
  declare kind: SkillKind;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  declare name: string;

  @Column({
    type: DataType.STRING(500),
    allowNull: true,
  })
  declare iconUrl: string | null;

  @Column({
    type: DataType.STRING(60),
    allowNull: true,
  })
  declare iconKey: string | null;

  @Column({
    type: DataType.STRING(80),
    allowNull: true,
  })
  declare accentBg: string | null;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  declare showInMarquee: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  declare showInArena: boolean;

  @Column({
    type: DataType.STRING(180),
    allowNull: true,
  })
  declare titleId: string | null;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare descriptionId: string | null;

  @Column({
    type: DataType.STRING(180),
    allowNull: true,
  })
  declare titleEn: string | null;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare descriptionEn: string | null;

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
