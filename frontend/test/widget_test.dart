import 'package:flutter_test/flutter_test.dart';

import 'package:social_post_saas/features/posts/data/posts_repository.dart';

void main() {
  test('PostItem maps API json', () {
    final item = PostItem.fromJson({
      'id': 'uuid-1',
      'content': 'hello',
      'status': 'DRAFT',
    });

    expect(item.id, 'uuid-1');
    expect(item.content, 'hello');
    expect(item.status, 'DRAFT');
  });
}
