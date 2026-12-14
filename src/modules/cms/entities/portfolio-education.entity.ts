import { Column, DataType, Model, Table } from 'sequelize-typescript';

export enum EducationKind {
  EDUCATION = 'EDUCATION',
  BOOTCAMP = 'BOOTCAMP',
}

@Table({
  tableName: 'portfolio_educations',
  paranoid: true,
})
export class PortfolioEducation extends Model {
  @Column({
    type: DataType.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: DataType.UUIDV4,
  })
  declare id: string;

  @Column({
    type: DataType.ENUM(...Object.values(EducationKind)),
    allowNull: false,
    defaultValue: EducationKind.EDUCATION,
  })
  declare kind: EducationKind;

  @Column({
    type: DataType.STRING(180),
    allowNull: false,
  })
  declare name: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare startAt: number | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare endAt: number | null;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  declare isOngoing: boolean;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  declare periodLabelId: string | null;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  declare periodLabelEn: string | null;

  @Column({
    type: DataType.STRING(140),
    allowNull: false,
  })
  declare location: string;

  @Column({
    type: DataType.STRING(140),
    allowNull: true,
  })
  declare serviceById: string | null;

  @Column({
    type: DataType.STRING(140),
    allowNull: true,
  })
  declare serviceByEn: string | null;

  @Column({
    type: DataType.STRING(180),
    allowNull: false,
  })
  declare degreeOrProgramId: string;

  @Column({
    type: DataType.STRING(180),
    allowNull: false,
  })
  declare degreeOrProgramEn: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  declare summaryId: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  declare summaryEn: string;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: [],
  })
  declare highlightsId: string[];

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: [],
  })
  declare highlightsEn: string[];

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: [],
  })
  declare tagsId: string[];

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: [],
  })
  declare tagsEn: string[];

  @Column({
    type: DataType.STRING(120),
    allowNull: false,
    defaultValue: 'bg-[#B2F2BB] -rotate-1',
  })
  declare cardClass: string;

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
