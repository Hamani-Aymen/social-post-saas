/**
 * Exports the OpenAPI spec to `backend/openapi/openapi.json`.
 *
 * Uses NestJS preview mode so no live database connection is required.
 * Run: npm run openapi:export
 */
import '../src/config/load-env';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { buildOpenApiDocument, configureHttp } from '../src/common/swagger/swagger.config';

async function exportOpenApi(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    preview: true,
    logger: false,
  });

  configureHttp(app);
  const document = buildOpenApiDocument(app);

  const outDir = join(__dirname, '..', 'openapi');
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'openapi.json'), JSON.stringify(document, null, 2));

  await app.close();
  console.log('OpenAPI spec written to backend/openapi/openapi.json');
}

exportOpenApi().catch((err: unknown) => {
  console.error('Failed to export OpenAPI spec:', err);
  process.exit(1);
});
