import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { DefaultFindAllDto } from '../../../common/contracts/default-find-all.contract';
import { EducationKind } from '../entities/portfolio-education.entity';
import { ProjectCategory } from '../entities/portfolio-project.entity';
import { SkillKind } from '../entities/portfolio-skill.entity';

export class ListSkillsDto extends DefaultFindAllDto {
  @ApiPropertyOptional({ enum: SkillKind })
  @IsOptional()
  @IsEnum(SkillKind)
  kind?: SkillKind;
}

export class CreateSkillDto {
  @ApiProperty({ enum: SkillKind })
  @IsEnum(SkillKind)
  kind!: SkillKind;

  @ApiProperty()
  @IsString()
  @MaxLength(100)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  iconUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  iconKey?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  accentBg?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  showInMarquee?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  showInArena?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(180)
  titleId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descriptionId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(180)
  titleEn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descriptionEn?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateSkillDto extends PartialType(CreateSkillDto) {}

export class ListProjectsDto extends DefaultFindAllDto {
  @ApiPropertyOptional({ enum: ProjectCategory })
  @IsOptional()
  @IsEnum(ProjectCategory)
  category?: ProjectCategory;
}

export class CreateProjectDto {
  @ApiProperty()
  @IsString()
  @MaxLength(100)
  slug!: string;

  @ApiProperty({ enum: ProjectCategory })
  @IsEnum(ProjectCategory)
  category!: ProjectCategory;

  @ApiProperty()
  @IsString()
  @MaxLength(40)
  year!: string;

  @ApiPropertyOptional({ default: 'bg-[#FFE066]' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  bgColor?: string;

  @ApiPropertyOptional({ default: 'md:-rotate-1' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  rotate?: string;

  @ApiPropertyOptional({ default: 'md:col-span-6' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  colSpan?: string;

  @ApiPropertyOptional({ default: 'honda-orico' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  artStyle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  thumbnailUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  liveUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  repoUrl?: string;

  @ApiPropertyOptional({ example: '1.000+' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  totalUsers?: string | null;

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  stack!: string[];

  @ApiProperty()
  @IsString()
  @MaxLength(200)
  titleId!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(100)
  badgeLabelId!: string;

  @ApiProperty()
  @IsString()
  descriptionId!: string;

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  highlightsId!: string[];

  @ApiProperty()
  @IsString()
  @MaxLength(200)
  titleEn!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(100)
  badgeLabelEn!: string;

  @ApiProperty()
  @IsString()
  descriptionEn!: string;

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  highlightsEn!: string[];

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateProjectDto extends PartialType(CreateProjectDto) {}

export class ListExperiencesDto extends DefaultFindAllDto {}

export class ExperienceRoleDto {
  @ApiProperty()
  @IsString()
  positionId!: string;

  @ApiProperty()
  @IsString()
  nameId!: string;

  @ApiProperty()
  @IsString()
  descriptionId!: string;

  @ApiProperty()
  @IsString()
  positionEn!: string;

  @ApiProperty()
  @IsString()
  nameEn!: string;

  @ApiProperty()
  @IsString()
  descriptionEn!: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  startAt!: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  endAt!: number;

  @ApiProperty()
  @IsBoolean()
  isOngoing!: boolean;
}

export class CreateExperienceDto {
  @ApiProperty()
  @IsString()
  @MaxLength(180)
  companyName!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(30)
  shortCode!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  logoUrl?: string;

  @ApiProperty()
  @IsString()
  @MaxLength(180)
  addressId!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(180)
  addressEn!: string;

  @ApiProperty({ type: [ExperienceRoleDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExperienceRoleDto)
  roles!: ExperienceRoleDto[];

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateExperienceDto extends PartialType(CreateExperienceDto) {}

export class ListEducationsDto extends DefaultFindAllDto {
  @ApiPropertyOptional({ enum: EducationKind })
  @IsOptional()
  @IsEnum(EducationKind)
  kind?: EducationKind;
}

export class CreateEducationDto {
  @ApiProperty({ enum: EducationKind })
  @IsEnum(EducationKind)
  kind!: EducationKind;

  @ApiProperty()
  @IsString()
  @MaxLength(180)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  startAt?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  endAt?: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isOngoing?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  periodLabelId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  periodLabelEn?: string;

  @ApiProperty()
  @IsString()
  @MaxLength(140)
  location!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(140)
  serviceById?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(140)
  serviceByEn?: string;

  @ApiProperty()
  @IsString()
  @MaxLength(180)
  degreeOrProgramId!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(180)
  degreeOrProgramEn!: string;

  @ApiProperty()
  @IsString()
  summaryId!: string;

  @ApiProperty()
  @IsString()
  summaryEn!: string;

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  highlightsId!: string[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  highlightsEn!: string[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  tagsId!: string[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  tagsEn!: string[];

  @ApiPropertyOptional({ default: 'bg-[#B2F2BB] -rotate-1' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  cardClass?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateEducationDto extends PartialType(CreateEducationDto) {}

export class ListCertificatesDto extends DefaultFindAllDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;
}

export class CreateCertificateDto {
  @ApiProperty()
  @IsString()
  @MaxLength(200)
  name!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(140)
  issuer!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(60)
  category!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(140)
  credentialId!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(500)
  url!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  previewEmbedUrl?: string;

  @ApiPropertyOptional({ default: 'bg-white' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  bg?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateCertificateDto extends PartialType(CreateCertificateDto) {}
