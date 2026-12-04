class ConnectedPage {
  const ConnectedPage({
    required this.id,
    required this.platformPageId,
    required this.name,
    required this.status,
    required this.connectedAt,
  });

  final String id;
  final String platformPageId;
  final String name;
  final String status;
  final DateTime connectedAt;
}

class AvailablePage {
  const AvailablePage({
    required this.platformPageId,
    required this.name,
  });

  final String platformPageId;
  final String name;
}
