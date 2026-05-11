import 'package:flutter/material.dart';

class AppThemeData {
  final String key;
  final String name;
  final Color bg;
  final Color sidebar;
  final Color topbar;
  final Color card;
  final Color cardBorder;
  final Color accent;
  final Color text;
  final Color textMuted;
  final Color navText;
  final Color navActive;
  final List<Color> swatches;
  final String desc;

  const AppThemeData({
    required this.key,
    required this.name,
    required this.bg,
    required this.sidebar,
    required this.topbar,
    required this.card,
    required this.cardBorder,
    required this.accent,
    required this.text,
    required this.textMuted,
    required this.navText,
    required this.navActive,
    required this.swatches,
    required this.desc,
  });
}

final Map<String, AppThemeData> appThemes = {
  'dark': AppThemeData(
    key: 'dark',
    name: 'Dark (Default)',
    bg: const Color(0xFF0d0d0d),
    sidebar: const Color(0xFF141414),
    topbar: const Color(0xFF141414),
    card: const Color(0xFF1a1a1a),
    cardBorder: const Color(0x33f97316),
    accent: const Color(0xFFf97316),
    text: const Color(0xFFf1f5f9),
    textMuted: const Color(0xFF64748b),
    navText: const Color(0xFF94a3b8),
    navActive: const Color(0xFFf97316),
    swatches: [Color(0xFF0d0d0d), Color(0xFF141414), Color(0xFFf97316)],
    desc: 'Dark workshop theme with orange accent',
  ),
  'steel': AppThemeData(
    key: 'steel',
    name: 'Steel Blue',
    bg: const Color(0xFF0f172a),
    sidebar: const Color(0xFF1e293b),
    topbar: const Color(0xFF1e293b),
    card: const Color(0xFF1e293b),
    cardBorder: const Color(0x2638bdf8),
    accent: const Color(0xFF38bdf8),
    text: const Color(0xFFe2e8f0),
    textMuted: const Color(0xFF94a3b8),
    navText: const Color(0xFF94a3b8),
    navActive: const Color(0xFF38bdf8),
    swatches: [Color(0xFF0f172a), Color(0xFF1e293b), Color(0xFF38bdf8)],
    desc: 'Deep navy with sky blue accents',
  ),
  'light': AppThemeData(
    key: 'light',
    name: 'Light',
    bg: const Color(0xFFf1f5f9),
    sidebar: const Color(0xFF1e293b),
    topbar: const Color(0xFF1e293b),
    card: const Color(0xFFffffff),
    cardBorder: const Color(0x1a000000),
    accent: const Color(0xFFf97316),
    text: const Color(0xFF0f172a),
    textMuted: const Color(0xFF64748b),
    navText: const Color(0xFF94a3b8),
    navActive: const Color(0xFFf97316),
    swatches: [Color(0xFFf1f5f9), Color(0xFF1e293b), Color(0xFFf97316)],
    desc: 'Clean light mode with orange accent',
  ),
};
