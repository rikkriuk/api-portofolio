import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

export const LETTER_THEMES = [
  'rose-moon',
  'midnight-vinyl',
  'botanical-atelier',
] as const;

export type LetterTheme = (typeof LETTER_THEMES)[number];

export class VerifyLetterAccessDto {
  @ApiProperty({ example: 'Nama Lengkap' })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({ example: '123456' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  code?: string;

  @ApiPropertyOptional({ default: 'default' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  slug?: string;
}

export class LetterSongDto {
  @ApiProperty()
  @IsString()
  @MaxLength(160)
  title!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(160)
  artist!: string;
}

export class LetterPostmarkDto {
  @ApiProperty()
  @IsString()
  @MaxLength(40)
  top!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(40)
  big!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(20)
  bottom!: string;
}

export class LetterMomentDto {
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  time?: string | null;

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  paragraphs!: string[];

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isClosing?: boolean;
}

export class UpdatePrivateLetterDto {
  @ApiPropertyOptional({ enum: LETTER_THEMES, default: 'rose-moon' })
  @IsOptional()
  @IsIn(LETTER_THEMES)
  theme?: LetterTheme;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  notifyTelegram?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(160)
  recipientName?: string;

  @ApiPropertyOptional({
    description: 'Set a new PIN/access code (leave empty to keep existing PIN)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  accessCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  kicker?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  stampText?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  closingSign?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  outroText?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(12)
  authorInitial?: string;

  @ApiPropertyOptional({ type: LetterPostmarkDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LetterPostmarkDto)
  postmark?: LetterPostmarkDto;

  @ApiPropertyOptional({ type: LetterSongDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LetterSongDto)
  song?: LetterSongDto;

  @ApiPropertyOptional({ type: [LetterMomentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LetterMomentDto)
  moments?: LetterMomentDto[];
}
