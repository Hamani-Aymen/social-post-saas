import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, ok } from 'common/types/result';
import { AvailablePage, FACEBOOK_PORT, FacebookPort } from '../../domain/ports/facebook.port';
import {
  FACEBOOK_AUTH_REPOSITORY,
  FacebookAuthRepository,
} from '../../domain/repositories/facebook-auth.repository';

export interface ListAvailablePagesInput {
  userId: string;
}

export type ListAvailablePagesOutput = AvailablePage[];

@Injectable()
export class ListAvailablePagesUseCase implements UseCase<
  ListAvailablePagesInput,
  Result<ListAvailablePagesOutput>
> {
  constructor(
    @Inject(FACEBOOK_PORT)
    private readonly facebook: FacebookPort,
    @Inject(FACEBOOK_AUTH_REPOSITORY)
    private readonly facebookAuthRepository: FacebookAuthRepository,
  ) {}

  async execute(input: ListAvailablePagesInput): Promise<Result<ListAvailablePagesOutput>> {
    const auth = await this.facebookAuthRepository.findByUserId(input.userId);
    const pages = await this.facebook.listAvailablePages(auth?.longLivedUserToken);
    return ok(pages);
  }
}
