import 'package:openapi_generator_annotations/openapi_generator_annotations.dart';

/// OpenAPI codegen entry point for the NestJS API contract.
///
/// Regenerate after backend controller/DTO changes:
///   cd frontend && dart run build_runner build --delete-conflicting-outputs
///
/// Source spec: `backend/openapi/openapi.json` (produced by `npm run openapi:export`).
///
/// When the Java/build_runner pipeline works, pass OpenAPI Generator CLI flags
/// `useOptional=true` (and optionally `patchOnly=true`) so PATCH bodies can
/// distinguish omit / null / present. `DioProperties` in
/// `openapi_generator_annotations` 7.0.0 does not expose `useOptional`; the
/// hand-maintained [UpdatePostDto] implements that contract instead.
@Openapi(
  additionalProperties: DioProperties(
    pubName: 'api_client',
    pubAuthor: 'Social Post SaaS',
    nullableFields: true,
  ),
  inputSpec: InputSpec(path: '../backend/openapi/openapi.json'),
  generatorName: Generator.dio,
  runSourceGenOnOutput: true,
  outputDirectory: 'packages/api_client',
)
class OpenApiConfig {}
