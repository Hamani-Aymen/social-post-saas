import 'package:openapi_generator_annotations/openapi_generator_annotations.dart';

/// OpenAPI codegen entry point for the NestJS API contract.
///
/// Regenerate after backend controller/DTO changes:
///   cd frontend && dart run build_runner build --delete-conflicting-outputs
///
/// Source spec: `backend/openapi/openapi.json` (produced by `npm run openapi:export`).
@Openapi(
  additionalProperties: DioProperties(
    pubName: 'api_client',
    pubAuthor: 'Social Post SaaS',
  ),
  inputSpec: InputSpec(path: '../backend/openapi/openapi.json'),
  generatorName: Generator.dio,
  runSourceGenOnOutput: true,
  outputDirectory: 'packages/api_client',
)
class OpenApiConfig {}
