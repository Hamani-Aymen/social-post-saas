import 'package:api_client/api_client.dart';

import '../../domain/entities/user.dart';

class UserMapper {
  static User fromAuthUserDto(AuthUserDto dto) {
    return User(id: dto.id, email: dto.email);
  }
}
