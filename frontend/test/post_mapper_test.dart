import 'package:api_client/api_client.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:social_post_saas/features/posts/data/mappers/post_mapper.dart';

void main() {
  test('PostMapper maps PostResponseDto to domain Post', () {
    final dto = PostResponseDto(
      id: 'id-1',
      content: 'Hello',
      status: 'DRAFT',
      scheduledFor: '2026-07-16T12:00:00.000Z',
      createdAt: '2026-01-01T00:00:00.000Z',
    );

    final post = PostMapper.fromDto(dto);

    expect(post.id, 'id-1');
    expect(post.content, 'Hello');
    expect(post.status, 'DRAFT');
    expect(post.scheduledFor, DateTime.parse('2026-07-16T12:00:00.000Z'));
    expect(post.createdAt, DateTime.parse('2026-01-01T00:00:00.000Z'));
  });
}
