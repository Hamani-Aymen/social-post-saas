import { Page } from '../entities/page.entity';

export interface PageRepository {
  save(page: Page): Promise<void>;
  findById(id: string): Promise<Page | null>;
  findByPlatformPageId(platformPageId: string): Promise<Page | null>;
  findByUserId(userId: string): Promise<Page[]>;
  findConnectedByUserId(userId: string): Promise<Page[]>;
  countConnectedByUserId(userId: string): Promise<number>;
  delete(id: string): Promise<void>;
}

export const PAGE_REPOSITORY = Symbol('PageRepository');
