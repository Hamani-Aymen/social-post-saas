import { Injectable } from '@nestjs/common';
import { PostMediaType as PrismaPostMediaType } from '@prisma/client';
import { PrismaService } from 'database/prisma.service';
import { PostMedia, PostMediaType } from '../domain/entities/post-media.entity';
import { PostMediaRepository } from '../domain/repositories/post-media.repository';

@Injectable()
export class PrismaPostMediaRepository implements PostMediaRepository {
  constructor(private readonly prisma: PrismaService) {}

  async saveMany(media: PostMedia[]): Promise<void> {
    if (media.length === 0) return;
    await this.prisma.postMedia.createMany({
      data: media.map((m) => ({
        id: m.id,
        postId: m.postId,
        type: m.type as PrismaPostMediaType,
        path: m.path,
        sortOrder: m.sortOrder,
        createdAt: m.createdAt,
      })),
    });
  }

  async findByPostId(postId: string): Promise<PostMedia[]> {
    const records = await this.prisma.postMedia.findMany({
      where: { postId },
      orderBy: { sortOrder: 'asc' },
    });
    return records.map(
      (r) =>
        new PostMedia(r.id, r.postId, r.type as PostMediaType, r.path, r.sortOrder, r.createdAt),
    );
  }

  async deleteByPostId(postId: string): Promise<void> {
    await this.prisma.postMedia.deleteMany({ where: { postId } });
  }
}
