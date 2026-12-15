import { BadGatewayException, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { CmsContentService } from './cms-content.service';
import {
  buildSafeResumeFilename,
  resolveResumePdfSource,
  toDirectPdfExportUrl,
} from './resume-pdf.helper';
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

  it('persists trimmed pdfUrl and clears empty pdfUrl in updateSiteProfile', async () => {
    const save = jest.fn().mockImplementation(async function (this: any) {
      return this;
    });
    const profileRecord: any = {
      id: 'default',
      pdfUrl: null,
      general: {},
      hero: {},
      resume: {},
      languages: [],
      socials: [],
      sections: {},
    };
    profileRecord.save = save.bind(profileRecord);

    const profileModel = makeModelMock();
    profileModel.findOrCreate.mockResolvedValue([profileRecord, false]);

    const service = new CmsContentService(
      profileModel,
      makeModelMock(),
      makeModelMock(),
      makeModelMock(),
      makeModelMock(),
      makeModelMock(),
      makeModelMock(),
    );

    const updated = await service.updateSiteProfile({
      pdfUrl: '  https://docs.google.com/document/d/abc/edit?usp=sharing  ',
    });
    expect(updated.pdfUrl).toBe('https://docs.google.com/document/d/abc/edit?usp=sharing');

    const cleared = await service.updateSiteProfile({ pdfUrl: '   ' });
    expect(cleared.pdfUrl).toBeNull();
    expect(save).toHaveBeenCalledTimes(2);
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

  it('resolves, sanitizes, and streams downloadable resume PDF', async () => {
    expect(
      toDirectPdfExportUrl(
        'https://docs.google.com/document/d/doc-123/edit?usp=sharing',
      ),
    ).toBe('https://docs.google.com/document/d/doc-123/export?format=pdf');
    expect(
      toDirectPdfExportUrl(
        'https://drive.google.com/file/d/file-99/view?usp=sharing',
      ),
    ).toBe('https://drive.google.com/uc?export=download&id=file-99');
    expect(() => toDirectPdfExportUrl('http://127.0.0.1:3002/secret.pdf')).toThrow(
      BadRequestException,
    );
    expect(buildSafeResumeFilename('Riki Ridwan!')).toBe('CV-Riki-Ridwan.pdf');
    expect(() => resolveResumePdfSource(null, 'id')).toThrow(NotFoundException);

    const profileModel = makeModelMock();
    profileModel.findByPk.mockResolvedValue({
      id: 'default',
      pdfUrl: 'https://docs.google.com/document/d/doc-123/edit?usp=sharing',
      general: { fullName: 'RIKI RIDWAN' },
      resume: { en: { pdfUrl: 'https://example.com/en-cv.pdf' } },
    });

    const service = new CmsContentService(
      profileModel,
      makeModelMock(),
      makeModelMock(),
      makeModelMock(),
      makeModelMock(),
      makeModelMock(),
      makeModelMock(),
    );

    const originalFetch = global.fetch;
    global.fetch = jest.fn(async () =>
      new Response(Buffer.from('%PDF-1.4\n...'), {
        status: 200,
        headers: { 'content-type': 'application/pdf' },
      }),
    ) as typeof fetch;

    try {
      const idRes = await service.getDownloadableResumePdf('id');
      expect(idRes.filename).toBe('CV-RIKI-RIDWAN.pdf');
      expect(idRes.buffer.subarray(0, 5).toString('ascii')).toBe('%PDF-');
      expect(global.fetch).toHaveBeenCalledWith(
        'https://docs.google.com/document/d/doc-123/export?format=pdf',
        expect.anything(),
      );

      await service.getDownloadableResumePdf('en');
      expect(global.fetch).toHaveBeenLastCalledWith(
        'https://example.com/en-cv.pdf',
        expect.anything(),
      );

      global.fetch = jest.fn(async () =>
        new Response('<html>Login required</html>', { status: 200 }),
      ) as typeof fetch;
      await expect(service.getDownloadableResumePdf('id')).rejects.toThrow(
        BadGatewayException,
      );
    } finally {
      global.fetch = originalFetch;
    }
  });
});
