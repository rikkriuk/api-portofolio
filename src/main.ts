import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { securityHeaders } from '@rikkriuk/libs-auth';
import * as dotenv from 'dotenv';
import * as fs from 'node:fs';
import * as path from 'node:path';

async function bootstrap() {
  const candidates = [
    path.resolve(process.cwd(), '.env.local'),
    path.resolve(process.cwd(), '.env'),
  ];
  for (const envPath of candidates) {
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath });
      break;
    }
  }

  const { AppModule } = await import('./app.module');
  const app = await NestFactory.create(AppModule);
  const isProduction = process.env.NODE_ENV === 'production';

  const httpApp = app.getHttpAdapter().getInstance();
  httpApp.disable('x-powered-by');
  const trustProxy = Number(process.env.TRUST_PROXY ?? 0);
  if (Number.isInteger(trustProxy) && trustProxy > 0) {
    httpApp.set('trust proxy', trustProxy);
  }
  app.use(securityHeaders(isProduction));

  const corsOrigins = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  const originMatchers = corsOrigins.map((entry) => {
    if (!entry.includes('*')) return entry;
    const escaped = entry
      .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\*/g, '[a-zA-Z0-9-]+');
    return new RegExp(`^${escaped}$`);
  });

  app.enableCors({
    origin: originMatchers.length > 0 ? originMatchers : true,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  if (!isProduction || process.env.SWAGGER_ENABLED === 'true') {
    const config = new DocumentBuilder()
      .setTitle('API Portofolio')
      .setDescription(
        'Portfolio & CMS REST API with auth powered by @rikkriuk/libs-auth',
      )
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document);
  }

  const port = Number(process.env.HTTP_PORT ?? process.env.PORT ?? 3002);
  await app.listen(port, '0.0.0.0');
}

bootstrap();
