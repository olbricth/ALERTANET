class Job {
  final int id;
  final String clientName;
  final String carType;
  final String tireSize;
  final bool needsPump;
  final String notes;
  final String status;
  final DateTime createdAt;

  const Job({
    required this.id,
    required this.clientName,
    required this.carType,
    required this.tireSize,
    required this.needsPump,
    required this.notes,
    required this.status,
    required this.createdAt,
  });

  Job copyWith({String? status}) => Job(
        id: id,
        clientName: clientName,
        carType: carType,
        tireSize: tireSize,
        needsPump: needsPump,
        notes: notes,
        status: status ?? this.status,
        createdAt: createdAt,
      );

  factory Job.fromJson(Map<String, dynamic> j) {
    final rawId = j['id'];
    final id = rawId is int
        ? rawId
        : int.tryParse(rawId?.toString() ?? '') ?? DateTime.now().millisecondsSinceEpoch;
    return Job(
      id: id,
      clientName: (j['clientName'] ?? j['customerName'] ?? '').toString(),
      carType: (j['carType'] ?? j['vehicleType'] ?? '').toString(),
      tireSize: (j['tireSize'] ?? '').toString(),
      needsPump: j['needsPump'] == true,
      notes: (j['notes'] ?? '').toString(),
      status: (j['status'] ?? JobStatus.pending).toString(),
      createdAt: DateTime.tryParse((j['createdAt'] ?? '').toString()) ?? DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'clientName': clientName,
        'carType': carType,
        'tireSize': tireSize,
        'needsPump': needsPump,
        'notes': notes,
        'status': status,
        'createdAt': createdAt.toIso8601String(),
      };
}

class JobStatus {
  static const pending    = 'Pending';
  static const inProgress = 'In Progress';
  static const solved     = 'Solved';
  static const cancelled  = 'Cancelled';
}

const kCarTypes = [
  'Sedan',
  'SUV / Crossover',
  'Pickup Truck',
  'Van / Minivan',
  'Hatchback',
  'Jeepney',
  'Bus / Truck',
  'Motorcycle',
  'Tricycle',
  'Other',
];

const kTireSizes = [
  '155/65 R13',
  '165/65 R13',
  '175/65 R14',
  '185/60 R14',
  '185/65 R14',
  '185/65 R15',
  '195/60 R15',
  '195/65 R15',
  '205/55 R16',
  '205/60 R16',
  '205/65 R15',
  '215/60 R16',
  '215/65 R16',
  '225/45 R17',
  '225/55 R17',
  '225/60 R17',
  '235/60 R18',
  '265/65 R17',
  'Other / Custom',
];
