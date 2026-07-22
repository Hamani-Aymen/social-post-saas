import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, ok } from 'common/types/result';
import { PAGE_REPOSITORY, PageRepository } from '../../domain/repositories/page.repository';

export interface ListConnectedPagesInput {
  userId: string;
}

export interface ConnectedPageItem {
  id: string;
  platformPageId: string;
  name: string;
  status: string;
  connectedAt: Date;
}

@Injectable()
export class ListConnectedPagesUseCase implements UseCase<
  ListConnectedPagesInput,
  Result<ConnectedPageItem[]>
> {
  constructor(
    @Inject(PAGE_REPOSITORY)
    private readonly pageRepository: PageRepository,
  ) {}

  async execute(input: ListConnectedPagesInput): Promise<Result<ConnectedPageItem[]>> {
    const pages = await this.pageRepository.findConnectedByUserId(input.userId);
    return ok(
      pages.map((p) => ({
        id: p.id,
        platformPageId: p.platformPageId,
        name: p.name,
        status: p.status,
        connectedAt: p.connectedAt,
      })),
    );
  }
}
