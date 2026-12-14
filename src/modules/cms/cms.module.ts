import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ContactModule } from '../contact/contact.module';
import { SupabaseStorageModule } from '../storage/supabase-storage.module';
import { CmsCertificatesController } from './controllers/cms-certificates.controller';
import { CmsDashboardController } from './controllers/cms-dashboard.controller';
import { CmsEducationsController } from './controllers/cms-educations.controller';
import { CmsExperiencesController } from './controllers/cms-experiences.controller';
import { CmsProfileController } from './controllers/cms-profile.controller';
import { CmsProjectsController } from './controllers/cms-projects.controller';
import { CmsSkillsController } from './controllers/cms-skills.controller';
import { CmsUploadController } from './controllers/cms-upload.controller';
import { PublicPortfolioController } from './controllers/public-portfolio.controller';
import { PortfolioCertificate } from './entities/portfolio-certificate.entity';
import { PortfolioEducation } from './entities/portfolio-education.entity';
import { PortfolioExperience } from './entities/portfolio-experience.entity';
import { PortfolioProject } from './entities/portfolio-project.entity';
import { PortfolioSkill } from './entities/portfolio-skill.entity';
import { PortfolioSiteProfile } from './entities/site-profile.entity';
import { CmsContentService } from './services/cms-content.service';

@Module({
  imports: [
    ContactModule,
    SupabaseStorageModule,
    SequelizeModule.forFeature([
      PortfolioSiteProfile,
      PortfolioSkill,
      PortfolioProject,
      PortfolioExperience,
      PortfolioEducation,
      PortfolioCertificate,
    ]),
  ],
  controllers: [
    PublicPortfolioController,
    CmsDashboardController,
    CmsProfileController,
    CmsSkillsController,
    CmsProjectsController,
    CmsExperiencesController,
    CmsEducationsController,
    CmsCertificatesController,
    CmsUploadController,
  ],
  providers: [CmsContentService],
  exports: [CmsContentService],
})
export class CmsModule {}
