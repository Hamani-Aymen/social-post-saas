export type PostTargetStatus = 'pending' | 'publishing' | 'published' | 'failed';

export class PostTarget {
  constructor(
    public readonly id: string,
    public readonly postId: string,
    public readonly platform: string,
    public readonly userId: string,
    public readonly status: PostTargetStatus
  ) {}
}

