export type PostStatus = 'draft' | 'scheduled' | 'published';

export class Post {
  constructor(
    public readonly id: string,
    public readonly content: string,
    public readonly status: PostStatus,
    public readonly scheduledFor: Date | null
  ) {}
}

