/// Thrown when register succeeds but the chained login fails.
class RegistrationLoginFailedException implements Exception {
  RegistrationLoginFailedException([
    this.message = 'Account created — please log in',
  ]);

  final String message;

  @override
  String toString() => message;
}
