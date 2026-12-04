export type PageStatus = 'CONNECTED' | 'DISCONNECTED';

export class Page {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly platformPageId: string,
    public readonly name: string,
    public readonly accessToken: string,
    public readonly status: PageStatus,
    public readonly connectedAt: Date,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}
