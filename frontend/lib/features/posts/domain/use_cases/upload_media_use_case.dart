import '../repositories/i_media_repository.dart';

class UploadMediaUseCase {
  UploadMediaUseCase(this._repository);

  final IMediaRepository _repository;

  Future<String> execute(String filePath, {String? filename}) =>
      _repository.uploadPhoto(filePath, filename: filename);
}
