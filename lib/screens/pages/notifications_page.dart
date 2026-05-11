import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/theme_provider.dart';
import '../../providers/jobs_provider.dart';
import '../../models/job.dart';

class NotificationsPage extends StatelessWidget {
  const NotificationsPage({super.key});

  @override
  Widget build(BuildContext context) {
    final t  = context.watch<ThemeProvider>().theme;
    final jp = context.watch<JobsProvider>();
    final active = [...jp.pending, ...jp.inProgress]
      ..sort((a, b) => b.createdAt.compareTo(a.createdAt));

    return Container(
      color: t.bg,
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header
            Text('Notifications',
                style: TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.w800,
                    color: t.text)),
            const SizedBox(height: 4),
            Text('Active service alerts',
                style: TextStyle(fontSize: 13, color: t.textMuted)),
            const SizedBox(height: 24),

            // Summary cards
            LayoutBuilder(builder: (ctx, c) {
              final cols = c.maxWidth > 600 ? 4 : 2;
              return GridView.count(
                crossAxisCount: cols,
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                crossAxisSpacing: 12,
                mainAxisSpacing: 12,
                childAspectRatio: 1.8,
                children: [
                  _sumCard('${jp.jobs.length}',       'Total',       const Color(0xFF94a3b8), t),
                  _sumCard('${jp.pending.length}',    'Pending',     const Color(0xFFf97316), t),
                  _sumCard('${jp.inProgress.length}', 'In Progress', const Color(0xFF3b82f6), t),
                  _sumCard('${jp.solved.length}',     'Solved',      const Color(0xFF22c55e), t),
                ],
              );
            }),
            const SizedBox(height: 24),

            // Active list
            if (active.isEmpty)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(vertical: 48),
                decoration: BoxDecoration(
                  color: t.card,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: t.cardBorder),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.check_circle_outline_rounded,
                        size: 52,
                        color: const Color(0xFF22c55e).withOpacity(0.4)),
                    const SizedBox(height: 12),
                    Text('All clear!',
                        style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w700,
                            color: t.text)),
                    const SizedBox(height: 4),
                    Text('No pending or in-progress jobs.',
                        style: TextStyle(fontSize: 12, color: t.textMuted)),
                  ],
                ),
              )
            else
              ...active.map((j) => _notifCard(j, t)),
          ],
        ),
      ),
    );
  }

  Widget _sumCard(String value, String label, Color color, t) => Container(
    padding: const EdgeInsets.all(16),
    decoration: BoxDecoration(
        color: t.card,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: color.withOpacity(0.2))),
    child: Column(
      mainAxisAlignment: MainAxisAlignment.center,
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        Text(value,
            style: TextStyle(
                fontSize: 28,
                fontWeight: FontWeight.w800,
                color: color,
                height: 1)),
        const SizedBox(height: 6),
        Text(label,
            style: TextStyle(fontSize: 12, color: t.textMuted),
            textAlign: TextAlign.center),
      ],
    ),
  );

  Widget _notifCard(Job j, t) {
    final isPending = j.status == JobStatus.pending;
    final sc = isPending ? const Color(0xFFf97316) : const Color(0xFF3b82f6);

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: t.card,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: sc.withOpacity(0.2)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Icon
          Container(
            width: 42,
            height: 42,
            decoration: BoxDecoration(
                color: sc.withOpacity(0.12),
                borderRadius: BorderRadius.circular(10)),
            child: Icon(Icons.tire_repair_rounded, size: 22, color: sc),
          ),
          const SizedBox(width: 14),

          // Content
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Name + status badge on same row
                Row(
                  crossAxisAlignment: CrossAxisAlignment.center,
                  children: [
                    Expanded(
                      child: Text(j.clientName,
                          style: TextStyle(
                              fontWeight: FontWeight.w700,
                              fontSize: 14,
                              color: t.text)),
                    ),
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                          color: sc,
                          borderRadius: BorderRadius.circular(8)),
                      child: Text(j.status,
                          style: const TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              color: Colors.white)),
                    ),
                  ],
                ),
                const SizedBox(height: 4),

                // Car + tire size
                Text('${j.carType}  •  ${j.tireSize}',
                    style: TextStyle(
                        fontSize: 12,
                        color: sc,
                        fontWeight: FontWeight.w600)),
                const SizedBox(height: 8),

                // Pump info
                Container(
                  padding: const EdgeInsets.symmetric(
                      horizontal: 10, vertical: 7),
                  decoration: BoxDecoration(
                      color: t.bg,
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: t.cardBorder)),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.air_rounded,
                          size: 14,
                          color: j.needsPump
                              ? const Color(0xFF3b82f6)
                              : t.textMuted),
                      const SizedBox(width: 6),
                      Text(
                          j.needsPump
                              ? 'Pump needed'
                              : 'No pump needed',
                          style: TextStyle(
                              fontSize: 12, color: t.textMuted)),
                    ],
                  ),
                ),
                const SizedBox(height: 8),

                // Timestamp
                Row(
                  children: [
                    Icon(Icons.access_time_rounded,
                        size: 12, color: t.textMuted),
                    const SizedBox(width: 4),
                    Text(
                        j.createdAt
                            .toLocal()
                            .toString()
                            .substring(0, 16),
                        style: TextStyle(
                            fontSize: 11, color: t.textMuted)),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
