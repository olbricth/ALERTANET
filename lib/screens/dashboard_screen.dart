import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../providers/theme_provider.dart';
import '../providers/jobs_provider.dart';
import '../widgets/sidebar.dart';
import '../widgets/notification_bell.dart';
import 'pages/dashboard_home.dart';
import 'pages/new_job_page.dart';
import 'pages/job_management_page.dart';
import 'pages/active_jobs_page.dart';
import 'pages/completed_jobs_page.dart';
import 'pages/notifications_page.dart';
import 'pages/settings_page.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});
  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  String _activePage = 'dashboard';
  bool _sidebarCollapsed = false;
  String _globalSearch = '';
  final _searchCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!context.read<AuthProvider>().isLoggedIn) {
        Navigator.pushReplacementNamed(context, '/login');
      }
    });
  }

  @override
  void dispose() { _searchCtrl.dispose(); super.dispose(); }

  Widget _renderPage() {
    switch (_activePage) {
      case 'dashboard':       return const DashboardHome();
      case 'new-job':         return const NewJobPage();
      case 'job-management':  return JobManagementPage(initialSearch: _globalSearch, onSearchClear: () => setState(() => _globalSearch = ''));
      case 'active':          return const ActiveJobsPage();
      case 'completed':       return const CompletedJobsPage();
      case 'notifications':   return const NotificationsPage();
      case 'settings':        return const SettingsPage();
      default:                return const DashboardHome();
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.watch<ThemeProvider>().theme;
    final jp = context.watch<JobsProvider>();
    final activeCount = jp.pending.length + jp.inProgress.length;

    return Scaffold(
      backgroundColor: t.bg,
      body: Row(
        children: [
          AnimatedContainer(
            duration: const Duration(milliseconds: 220),
            width: _sidebarCollapsed ? 0 : 240,
            child: _sidebarCollapsed ? const SizedBox.shrink() : AppSidebar(
              activePage: _activePage,
              onPageChange: (p) => setState(() => _activePage = p),
              activeJobCount: activeCount,
            ),
          ),
          Expanded(
            child: Column(
              children: [
                // Topbar
                Container(
                  height: 58,
                  color: t.topbar,
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Row(
                    children: [
                      IconButton(
                        icon: Icon(Icons.menu_rounded, color: t.navText, size: 20),
                        onPressed: () => setState(() => _sidebarCollapsed = !_sidebarCollapsed),
                      ),
                      const SizedBox(width: 6),
                      // Search
                      Expanded(
                        child: Container(
                          height: 36,
                          decoration: BoxDecoration(
                            color: t.accent.withOpacity(0.06),
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: t.accent.withOpacity(0.15)),
                          ),
                          child: TextField(
                            controller: _searchCtrl,
                            style: TextStyle(fontSize: 13, color: t.text),
                            decoration: InputDecoration(
                              hintText: 'Search jobs, plates, customers...',
                              hintStyle: TextStyle(color: t.textMuted, fontSize: 13),
                              prefixIcon: Icon(Icons.search_rounded, size: 16, color: t.textMuted),
                              border: InputBorder.none,
                              contentPadding: const EdgeInsets.symmetric(vertical: 9),
                            ),
                            onSubmitted: (v) => setState(() { _globalSearch = v; _activePage = 'job-management'; }),
                          ),
                        ),
                      ),
                      const SizedBox(width: 14),
                      // Active badge
                      if (activeCount > 0)
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                          decoration: BoxDecoration(
                            color: const Color(0xFFf97316).withOpacity(0.12),
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(color: const Color(0xFFf97316).withOpacity(0.3)),
                          ),
                          child: Row(children: [
                            Container(width: 6, height: 6, decoration: const BoxDecoration(color: Color(0xFFf97316), shape: BoxShape.circle)),
                            const SizedBox(width: 6),
                            Text('$activeCount active', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Color(0xFFf97316))),
                          ]),
                        ),
                      const SizedBox(width: 10),
                      NotificationBell(count: jp.pending.length),
                      const SizedBox(width: 6),
                      OutlinedButton.icon(
                        onPressed: () async {
                          await context.read<AuthProvider>().logout();
                          if (mounted) Navigator.pushReplacementNamed(context, '/login');
                        },
                        icon: Icon(Icons.logout_rounded, size: 14, color: t.textMuted),
                        label: Text('Logout', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: t.textMuted)),
                        style: OutlinedButton.styleFrom(
                          side: BorderSide(color: t.accent.withOpacity(0.2)),
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                        ),
                      ),
                    ],
                  ),
                ),
                Expanded(child: _renderPage()),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
