import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  AuthClientModule,
  AuthVerificationMode,
  LIBS_AUTH_OPTIONS_TOKEN,
  LOCAL_AUTH_VERIFIER_TOKEN,
  mergeRolePermissionCatalog,
  RoleController,
  RoleService,
  type VerifyTokenRpcResponse,
} from '@rikkriuk/libs-auth';
import request from 'supertest';
import { MeController } from './modules/auth-demo/me.controller';
import { CmsCertificatesController } from './modules/cms/controllers/cms-certificates.controller';
import { CmsDashboardController } from './modules/cms/controllers/cms-dashboard.controller';
import { CmsEducationsController } from './modules/cms/controllers/cms-educations.controller';
import { CmsExperiencesController } from './modules/cms/controllers/cms-experiences.controller';
import { CmsProfileController } from './modules/cms/controllers/cms-profile.controller';
import { CmsProjectsController } from './modules/cms/controllers/cms-projects.controller';
import { CmsSkillsController } from './modules/cms/controllers/cms-skills.controller';
import { CmsUploadController } from './modules/cms/controllers/cms-upload.controller';
import { PublicPortfolioController } from './modules/cms/controllers/public-portfolio.controller';
import { CmsContentService } from './modules/cms/services/cms-content.service';
import { ContactService } from './modules/contact/contact.service';
import { ContactController } from './modules/contact/controllers/contact.controller';
import { PublicContactController } from './modules/contact/controllers/public-contact.controller';
import { HealthController } from './modules/health/health.controller';
import { CmsLettersController } from './modules/letters/controllers/cms-letters.controller';
import { LettersController } from './modules/letters/controllers/letters.controller';
import { LetterAccessGuard } from './modules/letters/letter-access.guard';
import { LettersService } from './modules/letters/letters.service';
import { SupabaseStorageService } from './modules/storage/supabase-storage.service';
import { PORTFOLIO_PERMISSIONS } from './portfolio.permissions';

describe('API Portofolio Integration with @rikkriuk/libs-auth', () => {
  const jwtSecret = 'integration-test-jwt-secret-min-32-chars!!';
  const jwtService = new JwtService({ secret: jwtSecret });
  let app: INestApplication;

  const mockVerifier = {
    verifyToken: jest.fn(
      async (token: string): Promise<VerifyTokenRpcResponse> => {
        const decoded = jwtService.verify(token);
        if (decoded.sub === 'revoked-user') {
          return { valid: false, reason: 'Access token has been revoked' };
        }
        return {
          valid: true,
          user: {
            id: decoded.sub,
            roleId: decoded.roleId ?? 'role-1',
            email: decoded.email ?? 'admin@rikkriuk.dev',
            username: 'rikkriuk',
            name: 'Riki Ridwan',
            isSuperAdmin: decoded.sub === 'admin-user',
            permissions:
              decoded.sub === 'admin-user'
                ? mergeRolePermissionCatalog(PORTFOLIO_PERMISSIONS)
                : { AUTH: ['LOGIN_WEB'] },
          },
        };
      },
    ),
  };

  const mockContactService = {
    create: jest.fn(async (dto) => ({
      id: 'inq-123',
      name: dto.name,
      email: dto.email,
      status: 'NEW',
    })),
    findAll: jest.fn(async () => ({
      items: [{ id: 'inq-123', name: 'Tester', status: 'NEW' }],
      total: 1,
      limit: 20,
      offset: 0,
    })),
    updateStatus: jest.fn(),
    softDelete: jest.fn(),
  };

  const mockCmsService = {
    getPublicBundle: jest.fn(async () => ({
      profile: { id: 'default', general: { brandName: 'RIKKRIUK.DEV' } },
      techSkills: [],
      softSkills: [],
      projects: [],
      experiences: [],
      educations: [],
      bootcamps: [],
      certificates: [],
    })),
    getSiteProfile: jest.fn(async () => ({
      id: 'default',
      pdfUrl: 'https://docs.google.com/document/d/abc/edit?usp=sharing',
      general: { brandName: 'RIKKRIUK.DEV' },
    })),
    getDownloadableResumePdf: jest.fn(async () => ({
      buffer: Buffer.from('%PDF-1.4 mock'),
      filename: 'CV-Riki-Ridwan.pdf',
    })),
    updateSiteProfile: jest.fn(async (dto) => ({
      id: 'default',
      ...dto,
    })),
    getDashboardStats: jest.fn(async () => ({
      techSkills: 18,
      softSkills: 4,
      projects: 4,
      experiences: 2,
      educations: 5,
      certificates: 8,
      totalContacts: 1,
      newContacts: 1,
    })),
    listSkills: jest.fn(async (q) => ({ items: [], total: 0, limit: q.limit, offset: q.offset })),
    createSkill: jest.fn(async (dto) => ({ id: 'skill-1', ...dto })),
    listProjects: jest.fn(async (q) => ({ items: [], total: 0, limit: q.limit, offset: q.offset })),
    listExperiences: jest.fn(async (q) => ({ items: [], total: 0, limit: q.limit, offset: q.offset })),
    listEducations: jest.fn(async (q) => ({ items: [], total: 0, limit: q.limit, offset: q.offset })),
    listCertificates: jest.fn(async (q) => ({ items: [], total: 0, limit: q.limit, offset: q.offset })),
    createCertificate: jest.fn(async (dto) => ({ id: 'cert-1', ...dto })),
  };

  const mockRoleModel = {
    findAndCountAll: jest.fn(),
    findByPk: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
  };

  const mockStorageService = {
    uploadPortfolioImage: jest.fn(
      async (folder: string) =>
        `https://example.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/${folder}/uploaded.png`,
    ),
  };

  const mockLettersService = {
    verifyAccess: jest.fn(async (dto: { name: string; code?: string }) => {
      if (dto.name !== 'Allowed Person') {
        return { statusCode: 401, body: { ok: false, message: 'Mismatch' } };
      }
      if (!dto.code) {
        return { statusCode: 200, body: { ok: false, nameValid: true, requiresCode: true } };
      }
      if (dto.code !== '112233') {
        return { statusCode: 401, body: { ok: false, message: 'Wrong PIN' } };
      }
      return {
        statusCode: 200,
        body: { ok: true, token: 'scoped-letter-token', expiresInMinutes: 60 },
      };
    }),
    authenticateRecipientToken: jest.fn(async (token: string) =>
      token === 'scoped-letter-token'
        ? { id: 'letter-1', slug: 'default', isActive: true, tokenVersion: 1 }
        : null,
    ),
    getVerifiedContent: jest.fn(() => ({
      ok: true,
      recipientName: 'Allowed Person',
      title: 'Untuk',
      moments: [],
    })),
    getCmsLetterDetail: jest.fn(async () => ({
      id: 'letter-1',
      slug: 'default',
      isActive: true,
      hasAccessCode: true,
    })),
    updateCmsLetter: jest.fn(async (_slug: string, dto: Record<string, any>) => ({
      id: 'letter-1',
      ...dto,
    })),
    revokeRecipientSessions: jest.fn(async () => ({ ok: true, tokenVersion: 2 })),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        JwtModule.register({ secret: jwtSecret }),
        AuthClientModule.register({
          mode: AuthVerificationMode.LOCAL,
          jwtSecret,
        }),
      ],
      controllers: [
        HealthController,
        MeController,
        RoleController,
        PublicContactController,
        ContactController,
        PublicPortfolioController,
        CmsDashboardController,
        CmsProfileController,
        CmsSkillsController,
        CmsProjectsController,
        CmsExperiencesController,
        CmsEducationsController,
        CmsCertificatesController,
        CmsUploadController,
        LettersController,
        CmsLettersController,
      ],
      providers: [
        { provide: LOCAL_AUTH_VERIFIER_TOKEN, useValue: mockVerifier },
        {
          provide: LIBS_AUTH_OPTIONS_TOKEN,
          useValue: {
            jwtSecret,
            extraPermissions: PORTFOLIO_PERMISSIONS,
          },
        },
        { provide: 'RoleRepository', useValue: mockRoleModel },
        RoleService,
        { provide: ContactService, useValue: mockContactService },
        { provide: CmsContentService, useValue: mockCmsService },
        { provide: SupabaseStorageService, useValue: mockStorageService },
        { provide: LettersService, useValue: mockLettersService },
        LetterAccessGuard,
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('serves public health, public portfolio bundle, and contact submission without auth', async () => {
    await request(app.getHttpServer())
      .get('/v1/health')
      .expect(200)
      .expect((res) => {
        expect(res.body.service).toBe('api-portofolio');
      });

    await request(app.getHttpServer())
      .get('/v1/public/portfolio')
      .expect(200)
      .expect((res) => {
        expect(res.body.profile.general.brandName).toBe('RIKKRIUK.DEV');
      });

    await request(app.getHttpServer())
      .get('/v1/public/portfolio/resume/download?locale=id')
      .expect(200)
      .expect((res) => {
        expect(res.headers['content-type']).toContain('application/pdf');
        expect(res.headers['content-disposition']).toContain('attachment');
        expect(res.headers['content-disposition']).toContain('CV-Riki-Ridwan.pdf');
      });

    await request(app.getHttpServer())
      .post('/v1/contact')
      .send({
        name: 'Calon Klien',
        email: 'klien@example.com',
        description: 'Ingin diskusi pembuatan website.',
      })
      .expect(201)
      .expect((res) => {
        expect(res.body.id).toBe('inq-123');
      });
  });

  it('enforces @rikkriuk/libs-auth LibAuthGuard & @RequirePermission on protected routes', async () => {
    await request(app.getHttpServer()).get('/v1/me').expect(401);

    const adminToken = jwtService.sign({
      sub: 'admin-user',
      tokenType: 'access',
    });
    const guestToken = jwtService.sign({
      sub: 'regular-user',
      tokenType: 'access',
    });
    const revokedToken = jwtService.sign({
      sub: 'revoked-user',
      tokenType: 'access',
    });

    await request(app.getHttpServer())
      .get('/v1/me')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.service).toBe('api-portofolio');
        expect(res.body.user.isSuperAdmin).toBe(true);
      });

    await request(app.getHttpServer())
      .get('/v1/cms/profile')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.id).toBe('default');
        expect(res.body.pdfUrl).toContain('docs.google.com');
      });

    await request(app.getHttpServer())
      .put('/v1/cms/profile')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ pdfUrl: 'https://docs.google.com/document/d/new-cv/edit?usp=sharing' })
      .expect(200)
      .expect((res) => {
        expect(res.body.pdfUrl).toBe('https://docs.google.com/document/d/new-cv/edit?usp=sharing');
      });

    await request(app.getHttpServer())
      .get('/v1/roles/permissions/catalog')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.AUTH).toContain('LOGIN_CMS');
        expect(res.body.PROJECT).toContain('CREATE');
        expect(res.body.CERTIFICATE).toContain('LIST');
      });

    await request(app.getHttpServer())
      .post('/v1/cms/upload/image?folder=profile')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), {
        filename: 'avatar.png',
        contentType: 'image/png',
      })
      .expect(201)
      .expect((res) => {
        expect(res.body.url).toContain('/portfolio/profile/uploaded.png');
      });

    await request(app.getHttpServer())
      .post('/v1/cms/upload/image?folder=profile')
      .set('Authorization', `Bearer ${guestToken}`)
      .attach('file', Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), {
        filename: 'avatar.png',
        contentType: 'image/png',
      })
      .expect(403);

    await request(app.getHttpServer())
      .get('/v1/contact')
      .set('Authorization', `Bearer ${guestToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .get('/v1/me')
      .set('Authorization', `Bearer ${revokedToken}`)
      .expect(401);

    // Ensure @rikkriuk/libs-auth DefaultFindAllDto transforms query string limit/offset to integers
    for (const path of [
      '/v1/cms/skills?limit=25&offset=0',
      '/v1/cms/projects?limit=25&offset=0',
      '/v1/cms/experiences?limit=25&offset=0',
      '/v1/cms/educations?limit=25&offset=0',
      '/v1/cms/certificates?limit=25&offset=0&category=REACT',
      '/v1/contact?limit=25&offset=0',
      '/v1/roles?limit=25&offset=0',
    ]) {
      mockRoleModel.findAndCountAll.mockResolvedValueOnce({ rows: [], count: 0 });
      await request(app.getHttpServer())
        .get(path)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    }

    await request(app.getHttpServer())
      .post('/v1/cms/skills')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        kind: 'TECH',
        name: 'DOCKER',
        iconUrl: '/assets/tech/docker.svg',
        showInMarquee: true,
        showInArena: true,
        sortOrder: 23,
        isActive: true,
      })
      .expect(201)
      .expect((res) => {
        expect(res.body.id).toBe('skill-1');
        expect(res.body.name).toBe('DOCKER');
      });

    await request(app.getHttpServer())
      .post('/v1/cms/certificates')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'React Expert',
        issuer: 'Dicoding',
        category: 'REACT',
        credentialId: 'CERT-123',
        url: 'https://dicoding.com/certificates/123',
      })
      .expect(201)
      .expect((res) => {
        expect(res.body.category).toBe('REACT');
      });

    // Private letters isolation & RBAC checks
    await request(app.getHttpServer()).get('/v1/letters/content').expect(401);
    await request(app.getHttpServer()).get('/v1/letters/audio').expect(401);
    await request(app.getHttpServer())
      .get('/v1/letters/content')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(401);
    await request(app.getHttpServer())
      .get('/v1/cms/letters/default')
      .set('Authorization', `Bearer ${guestToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/v1/cms/letters/default')
      .set('Authorization', 'Bearer scoped-letter-token')
      .expect(401);
    await request(app.getHttpServer())
      .get('/v1/cms/letters/default')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.hasAccessCode).toBe(true);
      });
    await request(app.getHttpServer())
      .post('/v1/letters/verify')
      .send({ name: 'Allowed Person', code: '112233' })
      .expect(200)
      .expect((res) => {
        expect(res.body.token).toBe('scoped-letter-token');
      });
    await request(app.getHttpServer())
      .get('/v1/letters/content')
      .set('Authorization', 'Bearer scoped-letter-token')
      .expect(200)
      .expect((res) => {
        expect(res.headers['cache-control']).toContain('no-store');
        expect(res.headers['x-robots-tag']).toBe('noindex, nofollow');
        expect(res.body.recipientName).toBe('Allowed Person');
      });
  });
});
