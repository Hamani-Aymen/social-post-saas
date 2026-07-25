import { INestApplication, VersioningType } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';

/**
 * Builds the OpenAPI document for this API.
 *
 * Shared between `main.ts` (dev Swagger UI) and `scripts/export-openapi.ts`
 * (committed `openapi/openapi.json` for Flutter codegen).
 */
export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Social Post SaaS API')
    .setDescription(
      'v1 prototype — auth, posts CRUD, Facebook Page connect (fake adapter), multi-photo publish, Messenger inbox.',
    )
    .setVersion('1.0.0-prototype')
    .addBearerAuth()
    .build();

  return SwaggerModule.createDocument(app, config);
}

/**
 * Applies the same global HTTP configuration as `main.ts`.
 * Keeps the exported spec aligned with the running server.
 */
export function configureHttp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI });
}
