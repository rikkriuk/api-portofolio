import { ConflictException } from '@nestjs/common';
import { CmsContentService } from './cms-content.service';
import { ProjectCategory } from '../entities/portfolio-project.entity';
import { SkillKind } from '../entities/portfolio-skill.entity';

describe('CmsContentService', () => {
  function makeModelMock() {
    return {
      findAll: jest.fn().mockResolvedValue([]),
      findByPk: jest.fn().mockResolvedValue(null),
      findOne: jest.fn().mockResolvedValue(null),
      findOrCreate: jest.fn(),
      findAndCountAll: jest.fn().mockResolvedValue({ rows: [], count: 0 }),
      create: jest.fn(async (data) => ({ id: 'id-1', ...data })),
      count: jest.fn().mockResolvedValue(0),
    } as any;
  }

  it('aggregates active content in getPublicBundle split by kind', async () => {
    const profileModel = makeModelMock();
    profileModel.findByPk.mockResolvedValue({ id: 'default', general: { brandName: 'RIKKRIUK.DEV' } });

    const skillModel = makeModelMock();
    skillModel.findAll.mockResolvedValue([
      { id: 's1', kind: SkillKind.TECH, name: 'NestJS' },
      { id: 's2', kind: SkillKind.SOFT, name: 'ownership' },
    ]);

    const projectModel = makeModelMock();
    projectModel.findAll.mockResolvedValue([{ id: 'p1', slug: 'honda-orico' }]);

    const experienceModel = makeModelMock();
    const educationModel = makeModelMock();
    educationModel.findAll.mockResolvedValue([
      { id: 'e1', kind: 'EDUCATION', name: 'UNSIA' },
      { id: 'e2', kind: 'BOOTCAMP', name: 'Sanbercode' },
    ]);
    const certificateModel = makeModelMock();
    const contactModel = makeModelMock();

    const service = new CmsContentService(
      profileModel,
      skillModel,
      projectModel,
      experienceModel,
      educationModel,
      certificateModel,
      contactModel,
    );

    const bundle = await service.getPublicBundle();
    expect(bundle.techSkills).toHaveLength(1);
    expect(bundle.softSkills).toHaveLength(1);
    expect(bundle.educations).toHaveLength(1);
    expect(bundle.bootcamps).toHaveLength(1);
    expect(bundle.projects).toHaveLength(1);
  });

  it('rejects duplicate project slug on createProject', async () => {
    const projectModel = makeModelMock();
    projectModel.findOne.mockResolvedValue({ id: 'existing', slug: 'honda-orico' });

    const service = new CmsContentService(
      makeModelMock(),
      makeModelMock(),
      projectModel,
      makeModelMock(),
      makeModelMock(),
      makeModelMock(),
      makeModelMock(),
    );

    await expect(
      service.createProject({
        slug: 'honda-orico',
        category: ProjectCategory.FULLSTACK,
        year: '2026',
        stack: ['NestJS'],
        titleId: 'Test',
        badgeLabelId: 'FULLSTACK',
        descriptionId: 'Desc',
        highlightsId: ['H1'],
        titleEn: 'Test',
        badgeLabelEn: 'FULLSTACK',
        descriptionEn: 'Desc',
        highlightsEn: ['H1'],
      }),
    ).rejects.toThrow(ConflictException);
  });
});
