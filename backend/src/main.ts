// must precede AppModule import — do not reorder
import './config/load-env';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { shouldEnableCors } from './common/http/cors.policy';
import { buildOpenApiDocument, configureHttp } from './common/swagger/swagger.config';

async function bootstrap() {
  // rawBody required for Meta X-Hub-Signature-256 verification on Messenger webhooks.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    rawBody: true,
  });
  app.enableShutdownHooks();

  const config = app.get(ConfigService);

  configureHttp(app);

  if (shouldEnableCors(config.getOrThrow<string>('APP_ENV'))) {
    app.enableCors();
  }

  app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads' });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  const document = buildOpenApiDocument(app);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(config.getOrThrow('APP_PORT'));
  await app.listen(port);
}

bootstrap();
