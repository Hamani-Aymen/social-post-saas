import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import { Page } from '../../domain/entities/page.entity';
import { FACEBOOK_PORT, FacebookPort } from '../../domain/ports/facebook.port';
import { PAGE_REPOSITORY, PageRepository } from '../../domain/repositories/page.repository';
import {
  FACEBOOK_AUTH_REPOSITORY,
  FacebookAuthRepository,
} from '../../domain/repositories/facebook-auth.repository';

export interface ConnectPageInput {
  userId: string;
  platformPageId: string;
}

export interface ConnectPageOutput {
  id: string;
  platformPageId: string;
  name: string;
  status: string;
  connectedAt: Date;
}

/** v1.0 business rule: schema supports N pages; UI/use-case constrain to 1. */
const MAX_CONNECTED_PAGES_V1 = 1;

@Injectable()
export class ConnectPageUseCase implements UseCase<ConnectPageInput, Result<ConnectPageOutput>> {
  constructor(
    @Inject(PAGE_REPOSITORY)
    private readonly pageRepository: PageRepository,
    @Inject(FACEBOOK_PORT)
    private readonly facebook: FacebookPort,
    @Inject(FACEBOOK_AUTH_REPOSITORY)
    private readonly facebookAuthRepository: FacebookAuthRepository,
  ) {}

  async execute(input: ConnectPageInput): Promise<Result<ConnectPageOutput>> {
    const connectedCount = await this.pageRepository.countConnectedByUserId(input.userId);
    if (connectedCount >= MAX_CONNECTED_PAGES_V1) {
      return err(
        new Error(
          'v1.0 allows exactly one connected Page. Disconnect the current Page before connecting another.',
        ),
      );
    }

    const auth = await this.facebookAuthRepository.findByUserId(input.userId);
    const available = await this.facebook.listAvailablePages(auth?.longLivedUserToken);
    const match = available.find((p) => p.platformPageId === input.platformPageId);
    if (!match) {
      return err(new Error('Page not found among available Facebook Pages'));
    }

    const existing = await this.pageRepository.findByUserId(input.userId);
    const already = existing.find((p) => p.platformPageId === input.platformPageId);
    if (already && already.status === 'CONNECTED') {
      return ok({
        id: already.id,
        platformPageId: already.platformPageId,
        name: already.name,
        status: already.status,
        connectedAt: already.connectedAt,
      });
    }

    const now = new Date();
    const page = new Page(
      already?.id ?? randomUUID(),
      input.userId,
      match.platformPageId,
      match.name,
      match.accessToken,
      'CONNECTED',
      now,
      already?.createdAt ?? now,
      now,
    );

    await this.pageRepository.save(page);

    return ok({
      id: page.id,
      platformPageId: page.platformPageId,
      name: page.name,
      status: page.status,
      connectedAt: page.connectedAt,
    });
  }
}
