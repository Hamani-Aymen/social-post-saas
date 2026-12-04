import { Inject, Injectable, Logger } from '@nestjs/common';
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
import { classifyPageUniqueViolation, isPrismaP2002 } from '../page-unique-violation';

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

/** SPS-42 — never propagate adapter/Graph errors to the client. */
const STABLE_MESSAGE = 'Failed to subscribe the Facebook Page for Messenger. Please retry connect.';

/** SPS-42 — never leak Prisma/DB messages after subscribe succeeded. */
const SAVE_ERROR = 'Failed to save the Facebook Page connection. Please retry.';

type SubscribeBranch = 'new' | 'reconcile';

@Injectable()
export class ConnectPageUseCase implements UseCase<ConnectPageInput, Result<ConnectPageOutput>> {
  private readonly logger = new Logger(ConnectPageUseCase.name);

  constructor(
    @Inject(PAGE_REPOSITORY)
    private readonly pageRepository: PageRepository,
    @Inject(FACEBOOK_PORT)
    private readonly facebook: FacebookPort,
    @Inject(FACEBOOK_AUTH_REPOSITORY)
    private readonly facebookAuthRepository: FacebookAuthRepository,
  ) {}

  async execute(input: ConnectPageInput): Promise<Result<ConnectPageOutput>> {
    const auth = await this.facebookAuthRepository.findByUserId(input.userId);
    const available = await this.facebook.listAvailablePages(auth?.longLivedUserToken);
    const match = available.find((p) => p.platformPageId === input.platformPageId);
    if (!match) {
      return err(new Error('Page not found among available Facebook Pages'));
    }

    if (match.accessToken.trim().length === 0) {
      return err(new Error(STABLE_MESSAGE));
    }

    const existing = await this.pageRepository.findByUserId(input.userId);
    const already = existing.find((p) => p.platformPageId === input.platformPageId);

    if (already && already.status === 'CONNECTED') {
      return this.subscribeReconcile(input, match.accessToken, already);
    }

    const connectedCount = await this.pageRepository.countConnectedByUserId(input.userId);
    if (connectedCount >= MAX_CONNECTED_PAGES_V1) {
      return err(
        new Error(
          'v1.0 allows exactly one connected Page. Disconnect the current Page before connecting another.',
        ),
      );
    }

    return this.subscribeAndSaveNew(input, match, already);
  }

  private async subscribeReconcile(
    input: ConnectPageInput,
    pageAccessToken: string,
    already: Page,
  ): Promise<Result<ConnectPageOutput>> {
    const subscribed = await this.trySubscribe(input, pageAccessToken, 'reconcile');
    if (!subscribed) {
      return err(new Error(STABLE_MESSAGE));
    }
    // Read-only reconcile — zero repo writes (R5).
    return ok(toOutput(already));
  }

  private async subscribeAndSaveNew(
    input: ConnectPageInput,
    match: { platformPageId: string; name: string; accessToken: string },
    already: Page | undefined,
  ): Promise<Result<ConnectPageOutput>> {
    const subscribed = await this.trySubscribe(input, match.accessToken, 'new');
    if (!subscribed) {
      return err(new Error(STABLE_MESSAGE));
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

    try {
      await this.pageRepository.save(page);
    } catch (error) {
      const result = await this.handleSaveFailure(input, error);
      if (!result.ok) {
        this.logger.warn(
          `subscribe_ok_save_failed userId=${input.userId} platformPageId=${input.platformPageId}`,
        );
      }
      return result;
    }

    return ok(toOutput(page));
  }

  private async trySubscribe(
    input: ConnectPageInput,
    pageAccessToken: string,
    branch: SubscribeBranch,
  ): Promise<boolean> {
    this.logger.log(
      `subscribePageMessages userId=${input.userId} platformPageId=${input.platformPageId} branch=${branch}`,
    );
    try {
      await this.facebook.subscribePageMessages({
        platformPageId: input.platformPageId,
        pageAccessToken,
      });
      this.logger.log(
        `subscribePageMessages success userId=${input.userId} platformPageId=${input.platformPageId} branch=${branch}`,
      );
      return true;
    } catch {
      this.logger.warn(
        `subscribePageMessages fail userId=${input.userId} platformPageId=${input.platformPageId} branch=${branch}`,
      );
      return false;
    }
  }

  private async handleSaveFailure(
    input: ConnectPageInput,
    error: unknown,
  ): Promise<Result<ConnectPageOutput>> {
    if (!isPrismaP2002(error)) {
      return err(new Error(SAVE_ERROR));
    }

    const kind = classifyPageUniqueViolation(error);
    if (kind === 'unrelated') {
      return err(new Error(SAVE_ERROR));
    }

    // expected or ambiguous → reload-verify (authoritative safety)
    try {
      const rows = await this.pageRepository.findByUserId(input.userId);
      const match = rows.find(
        (p) => p.platformPageId === input.platformPageId && p.status === 'CONNECTED',
      );
      if (match) {
        return ok(toOutput(match));
      }
      return err(new Error(SAVE_ERROR));
    } catch {
      return err(new Error(SAVE_ERROR));
    }
  }
}

function toOutput(page: Page): ConnectPageOutput {
  return {
    id: page.id,
    platformPageId: page.platformPageId,
    name: page.name,
    status: page.status,
    connectedAt: page.connectedAt,
  };
}
