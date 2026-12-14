import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsObject, IsOptional } from 'class-validator';

export class UpdateSiteProfileDto {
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
