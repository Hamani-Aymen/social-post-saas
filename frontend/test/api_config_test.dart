import 'package:flutter_test/flutter_test.dart';
import 'package:social_post_saas/core/config/api_config.dart';

void main() {
  test('wsOrigin strips /api/v1 suffix from default baseUrl', () {
    expect(ApiConfig.baseUrl, 'http://10.20.13.9:3001/api/v1');
    expect(ApiConfig.wsOrigin, 'http://10.20.13.9:3001');
    expect(ApiConfig.wsOrigin, isNot(contains('/api/v1')));
  });
}
