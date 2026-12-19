import { Column, DataType, Model, Table } from 'sequelize-typescript';

export enum ProjectCategory {
  FULLSTACK = 'fullstack',
  FRONTEND = 'frontend',
  BACKEND = 'backend',
}

@Table({
  tableName: 'portfolio_projects',
  paranoid: true,
})
export class PortfolioProject extends Model {
  @Column({
    type: DataType.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: DataType.UUIDV4,
  })
  declare id: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    unique: true,
  })
  declare slug: string;

  @Column({
    type: DataType.ENUM(...Object.values(ProjectCategory)),
    allowNull: false,
    defaultValue: ProjectCategory.FULLSTACK,
  })
  declare category: ProjectCategory;

  @Column({
    type: DataType.STRING(40),
    allowNull: false,
  })
  declare year: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    defaultValue: 'bg-[#FFE066]',
  })
  declare bgColor: string;

  @Column({
    type: DataType.STRING(60),
    allowNull: false,
    defaultValue: 'md:-rotate-1',
  })
  declare rotate: string;

  @Column({
    type: DataType.STRING(60),
    allowNull: false,
    defaultValue: 'md:col-span-6',
  })
  declare colSpan: string;

  @Column({
    type: DataType.STRING(60),
    allowNull: false,
    defaultValue: 'honda-orico',
  })
  declare artStyle: string;

  @Column({
    type: DataType.STRING(500),
    allowNull: true,
  })
  declare thumbnailUrl: string | null;

  @Column({
    type: DataType.STRING(500),
    allowNull: true,
  })
  declare liveUrl: string | null;

  @Column({
    type: DataType.STRING(500),
    allowNull: true,
  })
  declare repoUrl: string | null;

  @Column({
    type: DataType.STRING(60),
    allowNull: true,
  })
  declare totalUsers: string | null;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: [],
  })
  declare stack: string[];

  @Column({
    type: DataType.STRING(200),
    allowNull: false,
  })
  declare titleId: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  declare badgeLabelId: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  declare descriptionId: string;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: [],
  })
  declare highlightsId: string[];

  @Column({
    type: DataType.STRING(200),
    allowNull: false,
  })
  declare titleEn: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  declare badgeLabelEn: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  declare descriptionEn: string;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: [],
  })
  declare highlightsEn: string[];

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
