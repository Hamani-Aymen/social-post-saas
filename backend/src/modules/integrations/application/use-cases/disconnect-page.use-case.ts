import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import { PAGE_REPOSITORY, PageRepository } from '../../domain/repositories/page.repository';

export interface DisconnectPageInput {
  userId: string;
  pageId: string;
}

@Injectable()
export class DisconnectPageUseCase implements UseCase<
  DisconnectPageInput,
  Result<{ success: true }>
> {
  constructor(
    @Inject(PAGE_REPOSITORY)
    private readonly pageRepository: PageRepository,
  ) {}

  async execute(input: DisconnectPageInput): Promise<Result<{ success: true }>> {
    const page = await this.pageRepository.findById(input.pageId);
    if (!page || page.userId !== input.userId) {
      return err(new Error('Page not found'));
    }

    await this.pageRepository.delete(page.id);
    return ok({ success: true as const });
  }
}
