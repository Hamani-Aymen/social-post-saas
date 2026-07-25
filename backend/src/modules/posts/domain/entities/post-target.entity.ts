export type PostTargetStatus = 'pending' | 'publishing' | 'published' | 'failed';

export class PostTarget {
  constructor(
    public readonly id: string,
    public readonly postId: string,
    public readonly platform: string,
    public readonly status: PostTargetStatus,
    public readonly pageId: string | null = null,
    public readonly platformPostId: string | null = null,
    public readonly errorMessage: string | null = null,
  ) {}
}
