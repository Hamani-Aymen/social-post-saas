abstract class IMediaRepository {
  Future<String> uploadPhoto(String filePath, {String? filename});
}
