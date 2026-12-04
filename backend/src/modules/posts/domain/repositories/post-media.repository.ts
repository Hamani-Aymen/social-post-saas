import { PostMedia } from '../entities/post-media.entity';

export interface PostMediaRepository {
  saveMany(media: PostMedia[]): Promise<void>;
  findByPostId(postId: string): Promise<PostMedia[]>;
  deleteByPostId(postId: string): Promise<void>;
}

export const POST_MEDIA_REPOSITORY = Symbol('PostMediaRepository');
