import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/app_theme.dart';

class ThemeProvider extends ChangeNotifier {
  String _themeKey = 'dark';

  ThemeProvider() { _load(); }

  String get themeKey => _themeKey;
  AppThemeData get theme => appThemes[_themeKey] ?? appThemes['dark']!;

  Future<void> _load() async {
    final prefs = await SharedPreferences.getInstance();
    _themeKey = prefs.getString('vulcatrack_theme') ?? 'dark';
    notifyListeners();
  }

  Future<void> setTheme(String key) async {
    _themeKey = key;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('vulcatrack_theme', key);
  }

  ThemeData get materialTheme {
    final t = theme;
    final isDark = t.bg.computeLuminance() < 0.2;
    return ThemeData(
      useMaterial3: true,
      brightness: isDark ? Brightness.dark : Brightness.light,
      scaffoldBackgroundColor: t.bg,
      colorScheme: isDark
          ? ColorScheme.dark(primary: t.accent, surface: t.card, onSurface: t.text)
          : ColorScheme.light(primary: t.accent, surface: t.card, onSurface: t.text),
      cardColor: t.card,
    );
  }
}
