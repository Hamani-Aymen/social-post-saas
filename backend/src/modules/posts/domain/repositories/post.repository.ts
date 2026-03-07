import { Post } from '../entities/post.entity';

export interface PostRepository {
  save(post: Post): Promise<void>;
  findById(id: string): Promise<Post | null>;
  findByUserId(userId: string): Promise<Post[]>;
  delete(id: string): Promise<void>;
}

export const POST_REPOSITORY = Symbol('PostRepository');
