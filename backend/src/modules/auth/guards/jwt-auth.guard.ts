import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JwtAuthGuard
 *
 * WHY wrap AuthGuard('jwt')?
 * - It's a best practice in NestJS to create your own guard class extending it.
 * - You avoid magic strings (`@UseGuards(AuthGuard('jwt'))`) scattered in controllers.
 * - You can override `handleRequest` later if you need custom logic (e.g., throwing a specific error).
 *
 * Usage:
 *   @UseGuards(JwtAuthGuard)
 *   @Get('profile')
 *   getProfile() { ... }
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  override canActivate(context: ExecutionContext) {
    // Add custom logic here if needed BEFORE default validation
    return super.canActivate(context);
  }

  override handleRequest(err: any, user: any, _info: any) {
    // Add custom logic here if needed AFTER default validation
    if (err || !user) {
      throw err || new UnauthorizedException();
    }
    return user;
  }
}
