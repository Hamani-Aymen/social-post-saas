import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * HttpExceptionFilter – global exception filter.
 *
 * WHY do we need this?
 * Without it, NestJS maps known exceptions (HttpException) to responses,
 * but unknown errors (e.g., runtime crashes, Prisma errors) produce an ugly
 * "Internal server error" with no details useful for debugging.
 *
 * This filter gives us:
 * 1. A CONSISTENT error shape: { statusCode, error, message } on every failure.
 * 2. A centralized place to log all errors — no scattered console.log.
 * 3. Safe behavior: we NEVER expose internal stack traces to the client.
 *
 * Alternatives considered:
 * - RpcExceptionFilter: for microservices, not relevant in Phase 1.
 * - Custom per-controller error handling: too scattered and inconsistent.
 *
 * Sources:
 * - https://docs.nestjs.com/exception-filters
 * - https://docs.nestjs.com/exception-filters#catch-everything
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse = exception instanceof HttpException ? exception.getResponse() : null;

    const message =
      exception instanceof HttpException
        ? typeof exceptionResponse === 'string'
          ? exceptionResponse
          : ((exceptionResponse as { message?: string | string[] })?.message ?? exception.message)
        : 'Internal server error';

    const code =
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'code' in exceptionResponse &&
      typeof (exceptionResponse as { code: unknown }).code === 'string'
        ? (exceptionResponse as { code: string }).code
        : undefined;

    // Log full error server-side (stack trace) — never send to client.
    this.logger.error(
      `[${request.method}] ${request.url} → ${status}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    response.status(status).json({
      statusCode: status,
      error: HttpStatus[status] ?? 'Unknown',
      message,
      ...(code ? { code } : {}),
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
