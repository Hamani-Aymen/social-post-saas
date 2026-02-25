import { Injectable } from '@nestjs/common';
import { Post } from '../domain/entities/post.entity';
import { PostRepository } from '../domain/repositories/post.repository';

@Injectable()
export class InMemoryPostRepository implements PostRepository {
  private readonly items = new Map<string, Post>();

  async save(post: Post): Promise<void> {
    this.items.set(post.id, post);
  }
}

