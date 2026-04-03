import { PostTarget } from '../entities/post-target.entity';

export interface PostTargetRepository {
  save(target: PostTarget): Promise<void>;
  findById(id: string): Promise<PostTarget | null>;
  findByPostId(postId: string): Promise<PostTarget[]>;
  delete(id: string): Promise<void>;
}

export const POST_TARGET_REPOSITORY = Symbol('PostTargetRepository');
