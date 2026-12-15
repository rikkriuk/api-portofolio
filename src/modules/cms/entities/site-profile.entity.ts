import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'portfolio_site_profiles',
})
export class PortfolioSiteProfile extends Model {
  @Column({
    type: DataType.STRING(40),
    primaryKey: true,
    allowNull: false,
    defaultValue: 'default',
  })
  declare id: string;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: {},
  })
  declare general: Record<string, any>;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: {},
  })
  declare hero: Record<string, any>;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: {},
  })
  declare resume: Record<string, any>;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: [],
  })
  declare languages: Array<Record<string, any>>;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: [],
  })
  declare socials: Array<Record<string, any>>;

  @Column({
    type: DataType.STRING(1000),
    allowNull: true,
  })
  declare pdfUrl: string | null;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: {},
  })
  declare sections: Record<string, any>;
}
