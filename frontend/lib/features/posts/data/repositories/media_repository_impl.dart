import 'package:api_client/api_client.dart';

import '../../domain/repositories/i_media_repository.dart';

class MediaRepositoryImpl implements IMediaRepository {
  MediaRepositoryImpl(this._client);

  final SocialPostApiClient _client;

  @override
  Future<String> uploadPhoto(String filePath, {String? filename}) async {
    final dto = await _client.media.uploadFile(
      filePath: filePath,
      filename: filename,
    );
    return dto.path;
  }
}
