export type PostStatus = 'DRAFT' | 'SCHEDULED' | 'PUBLISHED';

export class Post {
  constructor(
    public readonly id: string,
    public readonly content: string,
    public readonly status: PostStatus,
    public readonly scheduledFor: Date | null,
    public readonly userId: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}
