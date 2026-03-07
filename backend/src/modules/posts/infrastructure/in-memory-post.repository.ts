import { Injectable } from '@nestjs/common';
import { Post } from '../domain/entities/post.entity';
import { PostRepository } from '../domain/repositories/post.repository';

@Injectable()
export class InMemoryPostRepository implements PostRepository {
  private readonly items = new Map<string, Post>();

  async save(post: Post): Promise<void> {
    this.items.set(post.id, post);
  }

  async findById(id: string): Promise<Post | null> {
    return this.items.get(id) ?? null;
  }

  async findByUserId(userId: string): Promise<Post[]> {
    return Array.from(this.items.values()).filter((post) => post.userId === userId);
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
