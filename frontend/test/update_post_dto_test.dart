import 'package:api_client/api_client.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('UpdatePostDto.toJson', () {
    test('omitted scheduledFor yields empty or content-only body', () {
      expect(const UpdatePostDto().toJson(), <String, dynamic>{});
      expect(
        const UpdatePostDto(content: 'hi').toJson(),
        <String, dynamic>{'content': 'hi'},
      );
    });

    test('explicit null scheduledFor is serialized', () {
      expect(
        const UpdatePostDto(scheduledFor: null).toJson(),
        <String, dynamic>{'scheduledFor': null},
      );
    });

    test('timestamp scheduledFor is serialized', () {
      expect(
        const UpdatePostDto(scheduledFor: '2026-07-16T12:00:00Z').toJson(),
        <String, dynamic>{'scheduledFor': '2026-07-16T12:00:00Z'},
      );
    });
  });
}
