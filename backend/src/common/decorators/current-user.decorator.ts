import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * @CurrentUser() – extracts the authenticated user from the request.
 *
 * WHY a custom decorator?
 * After the JwtAuthGuard validates the token, Passport sets `request.user`
 * automatically. Without this decorator, every controller method would have to
 * do: `@Req() req: Request` and then `req.user` — verbose and error-prone.
 *
 * With @CurrentUser(), a controller looks like:
 *   create(@CurrentUser() user: AuthenticatedUser, @Body() dto: ...)
 *
 * Clean, readable, no Request import needed in the controller layer.
 *
 * Source:
 * - https://docs.nestjs.com/custom-decorators#param-decorators
 */
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<{ user: unknown }>();
  return request.user;
});
