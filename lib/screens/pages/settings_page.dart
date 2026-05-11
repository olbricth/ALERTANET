import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/theme_provider.dart';
import '../../providers/auth_provider.dart';
import '../../models/app_theme.dart';

class SettingsPage extends StatelessWidget {
  const SettingsPage({super.key});

  @override
  Widget build(BuildContext context) {
    final tp = context.watch<ThemeProvider>();
    final t = tp.theme;
    final auth = context.watch<AuthProvider>();

    return Container(
      color: t.bg,
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Settings', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: t.text)),
            const SizedBox(height: 4),
            Text('Manage your shop preferences', style: TextStyle(fontSize: 13, color: t.textMuted)),
            const SizedBox(height: 24),

            // Account
            _card(t, child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _sectionTitle('Account', Icons.person_rounded, t),
                const SizedBox(height: 16),
                Row(children: [
                  CircleAvatar(
                    radius: 24,
                    backgroundColor: t.accent.withOpacity(0.15),
                    child: Text(
                      auth.username.isNotEmpty ? auth.username[0].toUpperCase() : 'A',
                      style: TextStyle(color: t.accent, fontWeight: FontWeight.w800, fontSize: 18),
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(auth.username.isEmpty ? 'admin' : auth.username, style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: t.text)),
                      Text(auth.role.isEmpty ? 'Shop Owner' : auth.role, style: TextStyle(fontSize: 12, color: t.textMuted)),
                    ],
                  )),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: const Color(0xFF22c55e).withOpacity(0.12),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: const Color(0xFF22c55e).withOpacity(0.3)),
                    ),
                    child: const Text('Active', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: Color(0xFF22c55e))),
                  ),
                ]),
                const SizedBox(height: 16),
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: t.accent.withOpacity(0.06),
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: t.accent.withOpacity(0.15)),
                  ),
                  child: Row(children: [
                    Icon(Icons.lock_outline_rounded, size: 16, color: t.accent),
                    const SizedBox(width: 10),
                    Expanded(child: Text('Default credentials: admin / Admin@1234', style: TextStyle(fontSize: 12, color: t.textMuted))),
                  ]),
                ),
              ],
            )),
            const SizedBox(height: 20),

            // Theme
            _card(t, child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _sectionTitle('Appearance', Icons.palette_rounded, t),
                const SizedBox(height: 16),
                Text('Choose a color theme for the dashboard.', style: TextStyle(fontSize: 12, color: t.textMuted)),
                const SizedBox(height: 16),
                LayoutBuilder(builder: (ctx, c) {
                  final cols = c.maxWidth > 600 ? 3 : 1;
                  return GridView.count(
                    crossAxisCount: cols,
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    crossAxisSpacing: 12, mainAxisSpacing: 12,
                    childAspectRatio: cols == 3 ? 1.8 : 3.5,
                    children: appThemes.entries.map((entry) {
                      final key = entry.key;
                      final theme = entry.value;
                      final selected = tp.themeKey == key;
                      return GestureDetector(
                        onTap: () => tp.setTheme(key),
                        child: AnimatedContainer(
                          duration: const Duration(milliseconds: 180),
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: t.bg,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: selected ? t.accent : t.cardBorder, width: selected ? 2 : 1),
                            boxShadow: selected ? [BoxShadow(color: t.accent.withOpacity(0.15), blurRadius: 10)] : [],
                          ),
                          child: Row(children: [
                            Row(children: theme.swatches.map((c) => Container(
                              width: 20, height: 20,
                              margin: const EdgeInsets.only(right: 5),
                              decoration: BoxDecoration(color: c, shape: BoxShape.circle, border: Border.all(color: Colors.white.withOpacity(0.15))),
                            )).toList()),
                            const SizedBox(width: 10),
                            Expanded(child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Text(theme.name, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: t.text)),
                                Text(theme.desc, style: TextStyle(fontSize: 10, color: t.textMuted)),
                              ],
                            )),
                            if (selected) Icon(Icons.check_circle_rounded, size: 18, color: t.accent),
                          ]),
                        ),
                      );
                    }).toList(),
                  );
                }),
              ],
            )),
            const SizedBox(height: 20),

            // About
            _card(t, child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _sectionTitle('About', Icons.info_outline_rounded, t),
                const SizedBox(height: 14),
                _infoRow('App', 'VulcaTrack', t),
                _infoRow('Version', '1.0.0', t),
                _infoRow('Purpose', 'Vulcanizing Shop Management', t),
                _infoRow('Platform', 'Flutter (Web / Mobile)', t),
              ],
            )),
          ],
        ),
      ),
    );
  }

  Widget _sectionTitle(String title, IconData icon, t) => Row(children: [
    Icon(icon, size: 16, color: t.accent),
    const SizedBox(width: 8),
    Text(title, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: t.text)),
  ]);

  Widget _infoRow(String label, String value, t) => Padding(
    padding: const EdgeInsets.only(bottom: 10),
    child: Row(children: [
      SizedBox(width: 100, child: Text(label, style: TextStyle(fontSize: 12, color: t.textMuted))),
      Text(value, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: t.text)),
    ]),
  );

  Widget _card(t, {required Widget child}) => Container(
    width: double.infinity,
    padding: const EdgeInsets.all(22),
    decoration: BoxDecoration(
      color: t.card,
      borderRadius: BorderRadius.circular(16),
      border: Border.all(color: t.cardBorder),
    ),
    child: child,
  );
}
