import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateSiteProfileDto {
  @ApiPropertyOptional({
    description: 'Primary Resume / CV URL (Google Docs / Google Drive / PDF URL)',
    example:
      'https://docs.google.com/document/d/1nKpGcu3sPUYM49L_3wNS47XOlJUbspubtGHnKuUk8gU/edit?usp=sharing',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  pdfUrl?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  general?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  hero?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  resume?: Record<string, any>;

  @ApiPropertyOptional({ type: [Object] })
  @IsOptional()
  @IsArray()
  languages?: Array<Record<string, any>>;

  @ApiPropertyOptional({ type: [Object] })
  @IsOptional()
  @IsArray()
  socials?: Array<Record<string, any>>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  sections?: Record<string, any>;
}
