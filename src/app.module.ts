import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import {
  LIB_AUTH_MODELS,
  LibsAuthModule,
  requireEnv,
} from '@rikkriuk/libs-auth';
import { MeController } from './modules/auth-demo/me.controller';
import { CmsModule } from './modules/cms/cms.module';
import { ContactModule } from './modules/contact/contact.module';
import { HealthController } from './modules/health/health.controller';
import { LettersModule } from './modules/letters/letters.module';
import { PORTFOLIO_PERMISSIONS } from './portfolio.permissions';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      useFactory: () => ({
        dialect: 'postgres',
        host: requireEnv('DB_HOST', '127.0.0.1'),
        port: Number(process.env.DB_PORT ?? 5432),
        username: requireEnv('DB_USERNAME', 'postgres'),
        password: requireEnv('DB_PASSWORD', 'postgres'),
        database: requireEnv('DB_NAME', 'api_portofolio'),
        models: [...LIB_AUTH_MODELS],
        autoLoadModels: true,
        synchronize: false,
        logging: false,
      }),
    }),
    LibsAuthModule.forRootAsync({
      useFactory: () => ({
        jwtSecret: requireEnv(
          'JWT_SECRET',
          'local-dev-jwt-secret-key-min-32-chars!!',
        ),
        otpSecret: process.env.OTP_SECRET || undefined,
        accessTokenExpiresInSecond: Number(
          process.env.JWT_ACCESS_TOKEN_EXPIRES_IN_SECOND ?? 900,
        ),
        refreshTokenExpiresInSecond: Number(
          process.env.JWT_REFRESH_TOKEN_EXPIRES_IN_SECOND ?? 604800,
        ),
        webUrl: process.env.WEB_URL ?? 'http://localhost:5173',
        extraPermissions: PORTFOLIO_PERMISSIONS,
        mail: {
          appName: 'Portofolio Riki Ridwan',
          from: process.env.MAIL_FROM ?? 'portfolio@rikkriuk.dev',
        },
      }),
    }),
    ContactModule,
    CmsModule,
    LettersModule,
  ],
  controllers: [HealthController, MeController],
})
export class AppModule {}
