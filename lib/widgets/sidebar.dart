import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/theme_provider.dart';
import '../providers/auth_provider.dart';

class AppSidebar extends StatelessWidget {
  final String activePage;
  final void Function(String) onPageChange;
  final int activeJobCount;

  const AppSidebar({super.key, required this.activePage, required this.onPageChange, required this.activeJobCount});

  @override
  Widget build(BuildContext context) {
    final t = context.watch<ThemeProvider>().theme;
    final auth = context.watch<AuthProvider>();

    return Container(
      width: 240,
      color: t.sidebar,
      child: Column(
        children: [
          // Brand header
          Container(
            padding: const EdgeInsets.fromLTRB(20, 24, 20, 20),
            decoration: BoxDecoration(border: Border(bottom: BorderSide(color: t.accent.withOpacity(0.12)))),
            child: Row(
              children: [
                Container(
                  width: 36, height: 36,
                  decoration: BoxDecoration(color: t.accent.withOpacity(0.15), borderRadius: BorderRadius.circular(9), border: Border.all(color: t.accent.withOpacity(0.3))),
                  child: Icon(Icons.tire_repair_rounded, color: t.accent, size: 20),
                ),
                const SizedBox(width: 10),
                Text('VulcaTrack', style: TextStyle(fontWeight: FontWeight.w900, fontSize: 16, color: t.accent, letterSpacing: 0.5)),
              ],
            ),
          ),

          // Nav items
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(vertical: 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _label('OVERVIEW', t),
                  _item(context, 'dashboard', Icons.dashboard_rounded, 'Dashboard', t),
                  _label('TIRE SERVICES', t),
                  _item(context, 'new-job', Icons.add_circle_rounded, 'New Tire Service', t),
                  _item(context, 'job-management', Icons.list_alt_rounded, 'Service Records', t),
                  _label('REPORTS', t),
                  _item(context, 'active', Icons.pending_actions_rounded, 'Active Services', t, badge: activeJobCount),
                  _item(context, 'completed', Icons.check_circle_rounded, 'Completed', t),
                  _label('SYSTEM', t),
                  _item(context, 'notifications', Icons.notifications_rounded, 'Notifications', t, badge: activeJobCount),
                  _item(context, 'settings', Icons.settings_rounded, 'Settings', t),
                ],
              ),
            ),
          ),

          // User footer
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(border: Border(top: BorderSide(color: t.accent.withOpacity(0.1)))),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 18,
                  backgroundColor: t.accent.withOpacity(0.2),
                  child: Text(
                    auth.username.isNotEmpty ? auth.username[0].toUpperCase() : 'A',
                    style: TextStyle(color: t.accent, fontWeight: FontWeight.w800, fontSize: 14),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(auth.username, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: t.text), overflow: TextOverflow.ellipsis),
                      Text(auth.role, style: TextStyle(fontSize: 10, color: t.textMuted)),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _label(String text, t) => Padding(
    padding: const EdgeInsets.fromLTRB(20, 14, 20, 4),
    child: Text(text, style: TextStyle(fontSize: 9, fontWeight: FontWeight.w700, color: t.textMuted, letterSpacing: 1.5)),
  );

  Widget _item(BuildContext ctx, String page, IconData icon, String label, t, {int badge = 0}) {
    final active = activePage == page;
    return GestureDetector(
      onTap: () => onPageChange(page),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        margin: const EdgeInsets.symmetric(horizontal: 10, vertical: 2),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
        decoration: BoxDecoration(
          color: active ? t.accent.withOpacity(0.12) : Colors.transparent,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: active ? t.accent.withOpacity(0.25) : Colors.transparent),
        ),
        child: Row(
          children: [
            Icon(icon, size: 17, color: active ? t.accent : t.navText),
            const SizedBox(width: 10),
            Expanded(child: Text(label, style: TextStyle(fontSize: 13, fontWeight: active ? FontWeight.w700 : FontWeight.w400, color: active ? t.accent : t.navText))),
            if (badge > 0)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                decoration: BoxDecoration(color: const Color(0xFFf97316), borderRadius: BorderRadius.circular(20)),
                child: Text('$badge', style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.w800)),
              ),
          ],
        ),
      ),
    );
  }
}
