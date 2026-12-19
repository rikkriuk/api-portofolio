import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { ContactInquiry } from '../../contact/contact-inquiry.entity';
import { ContactStatus } from '../../contact/contact.contract';
import {
  CreateCertificateDto,
  CreateEducationDto,
  CreateExperienceDto,
  CreateProjectDto,
  CreateSkillDto,
  ListCertificatesDto,
  ListEducationsDto,
  ListExperiencesDto,
  ListProjectsDto,
  ListSkillsDto,
  UpdateCertificateDto,
  UpdateEducationDto,
  UpdateExperienceDto,
  UpdateProjectDto,
  UpdateSkillDto,
} from '../contracts/cms-items.contract';
import { UpdateSiteProfileDto } from '../contracts/site-profile.contract';
import { PortfolioCertificate } from '../entities/portfolio-certificate.entity';
import {
  EducationKind,
  PortfolioEducation,
} from '../entities/portfolio-education.entity';
import { PortfolioExperience } from '../entities/portfolio-experience.entity';
import { PortfolioProject } from '../entities/portfolio-project.entity';
import { PortfolioSkill, SkillKind } from '../entities/portfolio-skill.entity';
import { PortfolioSiteProfile } from '../entities/site-profile.entity';
import {
  buildSafeResumeFilename,
  fetchValidatedPdfBuffer,
  resolveResumePdfSource,
  toDirectPdfExportUrl,
} from './resume-pdf.helper';
import {
  findEntityOrThrow,
  listPaginated,
  softDeleteEntity,
  updateEntity,
} from './cms-crud.helper';

@Injectable()
export class CmsContentService {
  constructor(
    @InjectModel(PortfolioSiteProfile)
    private readonly profileModel: typeof PortfolioSiteProfile,
    @InjectModel(PortfolioSkill)
    private readonly skillModel: typeof PortfolioSkill,
    @InjectModel(PortfolioProject)
    private readonly projectModel: typeof PortfolioProject,
    @InjectModel(PortfolioExperience)
    private readonly experienceModel: typeof PortfolioExperience,
    @InjectModel(PortfolioEducation)
    private readonly educationModel: typeof PortfolioEducation,
    @InjectModel(PortfolioCertificate)
    private readonly certificateModel: typeof PortfolioCertificate,
    @InjectModel(ContactInquiry)
    private readonly contactModel: typeof ContactInquiry,
  ) {}

  async getPublicBundle() {
    const [profile, skills, projects, experiences, educations, certificates] =
      await Promise.all([
        this.profileModel.findByPk('default'),
        this.skillModel.findAll({
          where: { isActive: true },
          order: [
            ['sortOrder', 'ASC'],
            ['createdAt', 'ASC'],
          ],
        }),
        this.projectModel.findAll({
          where: { isActive: true },
          order: [
            ['sortOrder', 'ASC'],
            ['createdAt', 'ASC'],
          ],
        }),
        this.experienceModel.findAll({
          where: { isActive: true },
          order: [
            ['sortOrder', 'ASC'],
            ['createdAt', 'ASC'],
          ],
        }),
        this.educationModel.findAll({
          where: { isActive: true },
          order: [
            ['sortOrder', 'ASC'],
            ['createdAt', 'ASC'],
          ],
        }),
        this.certificateModel.findAll({
          where: { isActive: true },
          order: [
            ['sortOrder', 'ASC'],
            ['createdAt', 'ASC'],
          ],
        }),
      ]);

    return {
      profile: profile ?? null,
      techSkills: skills.filter((s) => s.kind === SkillKind.TECH),
      softSkills: skills.filter((s) => s.kind === SkillKind.SOFT),
      projects,
      experiences,
      educations: educations.filter((e) => e.kind === EducationKind.EDUCATION),
      bootcamps: educations.filter((e) => e.kind === EducationKind.BOOTCAMP),
      certificates,
    };
  }

  async getDashboardStats() {
    const [
      techSkills,
      softSkills,
      projects,
      experiences,
      educations,
      certificates,
      totalContacts,
      newContacts,
    ] = await Promise.all([
      this.skillModel.count({ where: { kind: SkillKind.TECH } }),
      this.skillModel.count({ where: { kind: SkillKind.SOFT } }),
      this.projectModel.count(),
      this.experienceModel.count(),
      this.educationModel.count(),
      this.certificateModel.count(),
      this.contactModel.count(),
      this.contactModel.count({ where: { status: ContactStatus.NEW } }),
    ]);

    return {
      techSkills,
      softSkills,
      projects,
      experiences,
      educations,
      certificates,
      totalContacts,
      newContacts,
    };
  }

  async getSiteProfile() {
    const [profile] = await this.profileModel.findOrCreate({
      where: { id: 'default' },
      defaults: {
        id: 'default',
        pdfUrl: null,
        general: {},
        hero: {},
        resume: {},
        languages: [],
        socials: [],
        sections: {},
      },
    });
    return profile;
  }

  async updateSiteProfile(dto: UpdateSiteProfileDto) {
    const profile = await this.getSiteProfile();
    if (dto.pdfUrl !== undefined) {
      const trimmed = typeof dto.pdfUrl === 'string' ? dto.pdfUrl.trim() : '';
      profile.pdfUrl = trimmed.length > 0 ? trimmed : null;
    }
    if (dto.general !== undefined) {
      profile.general = { ...(profile.general ?? {}), ...dto.general };
    }
    if (dto.hero !== undefined) {
      profile.hero = { ...(profile.hero ?? {}), ...dto.hero };
    }
    if (dto.resume !== undefined) {
      profile.resume = { ...(profile.resume ?? {}), ...dto.resume };
    }
    if (dto.languages !== undefined) {
      profile.languages = dto.languages;
    }
    if (dto.socials !== undefined) {
      profile.socials = dto.socials;
    }
    if (dto.sections !== undefined) {
      profile.sections = { ...(profile.sections ?? {}), ...dto.sections };
    }
    return profile.save();
  }

  async getDownloadableResumePdf(locale?: string): Promise<{
    buffer: Buffer;
    filename: string;
  }> {
    const profile = await this.profileModel.findByPk('default');
    const sourceUrl = resolveResumePdfSource(profile, locale);
    const exportUrl = toDirectPdfExportUrl(sourceUrl);
    const buffer = await fetchValidatedPdfBuffer(exportUrl);
    const filename = buildSafeResumeFilename(
      typeof profile?.general?.fullName === 'string'
        ? profile.general.fullName
        : null,
    );
    return { buffer, filename };
  }

  // ---- Skills ----
  listSkills(query: ListSkillsDto) {
    return listPaginated(
      this.skillModel,
      query,
      ['name', 'titleId', 'titleEn'],
      { kind: query.kind },
    );
  }

  getSkill(id: string) {
    return findEntityOrThrow(this.skillModel, id, 'Skill');
  }

  createSkill(dto: CreateSkillDto) {
    return this.skillModel.create({
      ...dto,
      name: dto.name.trim(),
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
      showInMarquee: dto.showInMarquee ?? true,
      showInArena: dto.showInArena ?? true,
    });
  }

  updateSkill(id: string, dto: UpdateSkillDto) {
    return updateEntity(
      this.skillModel,
      id,
      {
        ...dto,
        ...(dto.name ? { name: dto.name.trim() } : {}),
        ...(dto.sortOrder === null ? { sortOrder: 0 } : {}),
      },
      'Skill',
    );
  }

  deleteSkill(id: string) {
    return softDeleteEntity(this.skillModel, id, 'Skill');
  }

  // ---- Projects ----
  listProjects(query: ListProjectsDto) {
    return listPaginated(
      this.projectModel,
      query,
      ['slug', 'titleId', 'titleEn', 'descriptionId', 'descriptionEn'],
      { category: query.category },
    );
  }

  getProject(id: string) {
    return findEntityOrThrow(this.projectModel, id, 'Project');
  }

  async createProject(dto: CreateProjectDto) {
    const slug = dto.slug.trim().toLowerCase();
    const existing = await this.projectModel.findOne({ where: { slug } });
    if (existing) {
      throw new ConflictException('Project slug already exists');
    }
    const totalUsers =
      dto.totalUsers === undefined
        ? undefined
        : dto.totalUsers?.trim() || null;
    return this.projectModel.create({
      ...dto,
      slug,
      ...(totalUsers !== undefined ? { totalUsers } : {}),
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
    });
  }

  async updateProject(id: string, dto: UpdateProjectDto) {
    const totalUsers =
      dto.totalUsers === undefined
        ? undefined
        : dto.totalUsers?.trim() || null;
    const payload = {
      ...dto,
      ...(totalUsers !== undefined ? { totalUsers } : {}),
    };
    if (dto.slug) {
      const slug = dto.slug.trim().toLowerCase();
      const conflict = await this.projectModel.findOne({
        where: { slug, id: { [Op.ne]: id } },
      });
      if (conflict) {
        throw new ConflictException('Project slug already exists');
      }
      return updateEntity(this.projectModel, id, { ...payload, slug }, 'Project');
    }
    return updateEntity(this.projectModel, id, payload, 'Project');
  }

  deleteProject(id: string) {
    return softDeleteEntity(this.projectModel, id, 'Project');
  }

  // ---- Experiences ----
  listExperiences(query: ListExperiencesDto) {
    return listPaginated(this.experienceModel, query, [
      'companyName',
      'shortCode',
      'addressId',
      'addressEn',
    ]);
  }

  getExperience(id: string) {
    return findEntityOrThrow(this.experienceModel, id, 'Experience');
  }

  createExperience(dto: CreateExperienceDto) {
    return this.experienceModel.create({
      ...dto,
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
    });
  }

  updateExperience(id: string, dto: UpdateExperienceDto) {
    return updateEntity(this.experienceModel, id, dto, 'Experience');
  }

  deleteExperience(id: string) {
    return softDeleteEntity(this.experienceModel, id, 'Experience');
  }

  // ---- Educations & Bootcamps ----
  listEducations(query: ListEducationsDto) {
    return listPaginated(
      this.educationModel,
      query,
      ['name', 'degreeOrProgramId', 'degreeOrProgramEn', 'location'],
      { kind: query.kind },
    );
  }

  getEducation(id: string) {
    return findEntityOrThrow(this.educationModel, id, 'Education');
  }

  createEducation(dto: CreateEducationDto) {
    return this.educationModel.create({
      ...dto,
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
      isOngoing: dto.isOngoing ?? false,
    });
  }

  updateEducation(id: string, dto: UpdateEducationDto) {
    return updateEntity(this.educationModel, id, dto, 'Education');
  }

  deleteEducation(id: string) {
    return softDeleteEntity(this.educationModel, id, 'Education');
  }

  // ---- Certificates ----
  listCertificates(query: ListCertificatesDto) {
    return listPaginated(
      this.certificateModel,
      query,
      ['name', 'issuer', 'category', 'credentialId'],
      { category: query.category },
    );
  }

  getCertificate(id: string) {
    return findEntityOrThrow(this.certificateModel, id, 'Certificate');
  }

  createCertificate(dto: CreateCertificateDto) {
    return this.certificateModel.create({
      ...dto,
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
    });
  }

  updateCertificate(id: string, dto: UpdateCertificateDto) {
    return updateEntity(this.certificateModel, id, dto, 'Certificate');
  }

  deleteCertificate(id: string) {
    return softDeleteEntity(this.certificateModel, id, 'Certificate');
  }
}
