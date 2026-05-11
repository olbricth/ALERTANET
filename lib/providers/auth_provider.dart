import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

class AuthProvider extends ChangeNotifier {
  bool _isLoggedIn = false;
  String _username = '';
  String _role = '';

  bool get isLoggedIn => _isLoggedIn;
  String get username => _username;
  String get role => _role;

  static const _adminUser = 'admin';
  static const _adminPass = 'Admin@1234';

  AuthProvider() { _checkSession(); }

  Future<void> _checkSession() async {
    final prefs = await SharedPreferences.getInstance();
    if (prefs.getString('vulcatrack_token') != null) {
      _isLoggedIn = true;
      _username = prefs.getString('vulcatrack_username') ?? 'admin';
      _role = prefs.getString('vulcatrack_role') ?? 'Shop Owner';
      notifyListeners();
    }
  }

  Future<bool> login(String username, String password) async {
    await Future.delayed(const Duration(milliseconds: 350));
    if (username == _adminUser && password == _adminPass) {
      _isLoggedIn = true;
      _username = username;
      _role = 'Shop Owner';
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('vulcatrack_token', 'local_token');
      await prefs.setString('vulcatrack_username', username);
      await prefs.setString('vulcatrack_role', 'Shop Owner');
      notifyListeners();
      return true;
    }
    return false;
  }

  Future<void> logout() async {
    _isLoggedIn = false;
    _username = '';
    _role = '';
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('vulcatrack_token');
    await prefs.remove('vulcatrack_username');
    await prefs.remove('vulcatrack_role');
    notifyListeners();
  }
}
