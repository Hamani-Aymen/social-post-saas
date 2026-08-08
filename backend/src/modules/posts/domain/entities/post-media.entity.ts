export type PostMediaType = 'PHOTO' | 'VIDEO';

export class PostMedia {
  constructor(
    public readonly id: string,
    public readonly postId: string,
    public readonly type: PostMediaType,
    public readonly path: string,
    public readonly sortOrder: number,
    public readonly createdAt: Date,
  ) {}
}
