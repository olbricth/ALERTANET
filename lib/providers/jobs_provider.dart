import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/job.dart';

class JobsProvider extends ChangeNotifier {
  List<Job> _jobs = [];

  List<Job> get jobs => _jobs;
  List<Job> get pending    => _jobs.where((j) => j.status == JobStatus.pending).toList();
  List<Job> get inProgress => _jobs.where((j) => j.status == JobStatus.inProgress).toList();
  List<Job> get solved     => _jobs.where((j) => j.status == JobStatus.solved).toList();
  List<Job> get cancelled  => _jobs.where((j) => j.status == JobStatus.cancelled).toList();

  JobsProvider() { _load(); }

  Future<void> _load() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString('vulcatrack_jobs') ?? '[]';
    try {
      final list = jsonDecode(raw) as List;
      _jobs = list.map((e) => Job.fromJson(e as Map<String, dynamic>)).toList();
      _jobs.sort((a, b) => b.createdAt.compareTo(a.createdAt));
    } catch (_) {
      // stale/incompatible data — wipe and start fresh
      _jobs = [];
      await prefs.remove('vulcatrack_jobs');
    }
    notifyListeners();
  }

  Future<void> _save() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('vulcatrack_jobs', jsonEncode(_jobs.map((j) => j.toJson()).toList()));
  }

  void addJob(Job job) {
    _jobs.insert(0, job);
    _save();
    notifyListeners();
  }

  void updateStatus(int id, String status) {
    final idx = _jobs.indexWhere((j) => j.id == id);
    if (idx >= 0) {
      _jobs[idx] = _jobs[idx].copyWith(status: status);
      _save();
      notifyListeners();
    }
  }

  void deleteJob(int id) {
    _jobs.removeWhere((j) => j.id == id);
    _save();
    notifyListeners();
  }

  List<Job> search(String q) {
    if (q.trim().isEmpty) return _jobs;
    final query = q.toLowerCase();
    return _jobs.where((j) =>
        j.clientName.toLowerCase().contains(query) ||
        j.carType.toLowerCase().contains(query) ||
        j.tireSize.toLowerCase().contains(query)).toList();
  }

  List<Map<String, dynamic>> get monthlyData {
    final months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    final total   = List<int>.filled(12, 0);
    final solvedM = List<int>.filled(12, 0);
    final activeM = List<int>.filled(12, 0);
    for (final j in _jobs) {
      final m = j.createdAt.month - 1;
      total[m]++;
      if (j.status == JobStatus.solved)     solvedM[m]++;
      if (j.status == JobStatus.pending || j.status == JobStatus.inProgress) activeM[m]++;
    }
    return List.generate(12, (i) => {
      'month': months[i], 'total': total[i], 'solved': solvedM[i], 'active': activeM[i],
    });
  }
}
