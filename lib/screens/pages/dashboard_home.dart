import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:fl_chart/fl_chart.dart';
import '../../providers/theme_provider.dart';
import '../../providers/jobs_provider.dart';
import '../../models/job.dart';

class DashboardHome extends StatelessWidget {
  const DashboardHome({super.key});

  @override
  Widget build(BuildContext context) {
    final t = context.watch<ThemeProvider>().theme;
    final jp = context.watch<JobsProvider>();
    final jobs = jp.jobs;

    final total     = jobs.length;
    final pending   = jp.pending.length;
    final inProg    = jp.inProgress.length;
    final done      = jp.solved.length;
    final cancelled = jp.cancelled.length;

    return Container(
      color: t.bg,
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Page header
            Row(
              children: [
                Expanded(child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Dashboard', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: t.text)),
                    const SizedBox(height: 4),
                    Text('Vulcanizing Shop Overview', style: TextStyle(fontSize: 13, color: t.textMuted)),
                  ],
                )),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                  decoration: BoxDecoration(
                    color: t.accent.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: t.accent.withOpacity(0.25)),
                  ),
                  child: Row(children: [
                    Icon(Icons.tire_repair_rounded, size: 16, color: t.accent),
                    const SizedBox(width: 8),
                    Text('VulcaTrack', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: t.accent)),
                  ]),
                ),
              ],
            ),
            const SizedBox(height: 24),

            // Stat cards
            LayoutBuilder(builder: (ctx, c) {
              final cols = c.maxWidth > 800 ? 5 : c.maxWidth > 500 ? 3 : 2;
              return GridView.count(
                crossAxisCount: cols,
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                crossAxisSpacing: 12,
                mainAxisSpacing: 12,
                childAspectRatio: 1.7,
                children: [
                  _stat('Total',       total,     Icons.receipt_long_rounded,   const Color(0xFF94a3b8), t),
                  _stat('Pending',     pending,   Icons.hourglass_top_rounded,   const Color(0xFFf97316), t),
                  _stat('In Progress', inProg,    Icons.build_circle_rounded,    const Color(0xFF3b82f6), t),
                  _stat('Solved',      done,      Icons.check_circle_rounded,    const Color(0xFF22c55e), t),
                  _stat('Cancelled',   cancelled, Icons.cancel_rounded,          const Color(0xFFef4444), t),
                ],
              );
            }),
            const SizedBox(height: 20),

            // Charts
            LayoutBuilder(builder: (ctx, c) {
              final isWide = c.maxWidth > 700;
              if (isWide) {
                return Row(children: [
                  Expanded(child: _pieCard(done, pending + inProg, cancelled, t)),
                  const SizedBox(width: 14),
                  Expanded(child: _barCard(jp.monthlyData, t)),
                ]);
              }
              return Column(children: [
                _pieCard(done, pending + inProg, cancelled, t),
                const SizedBox(height: 14),
                _barCard(jp.monthlyData, t),
              ]);
            }),
            const SizedBox(height: 20),

            // Service breakdown
            _card(t, child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _cardTitle('🚗 Car Type Breakdown', t),
                const SizedBox(height: 16),
                if (jp.jobs.isEmpty)
                  Center(child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Text('No records yet', style: TextStyle(color: t.textMuted, fontSize: 12)),
                  ))
                else
                  ...(jp.jobs.fold<Map<String, int>>({}, (map, j) {
                    map[j.carType] = (map[j.carType] ?? 0) + 1;
                    return map;
                  }).entries.toList()
                    ..sort((a, b) => b.value.compareTo(a.value)))
                    .take(6)
                    .map((e) => _serviceRow(e.key, e.value, total, t)),
              ],
            )),
            const SizedBox(height: 20),

            // Recent jobs
            _card(t, child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                  _cardTitle('Recent Jobs', t),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(color: t.accent.withOpacity(0.1), borderRadius: BorderRadius.circular(6), border: Border.all(color: t.accent.withOpacity(0.25))),
                    child: Text('${jobs.length} total', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: t.accent)),
                  ),
                ]),
                const SizedBox(height: 14),
                if (jobs.isEmpty)
                  Center(child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Column(children: [
                      Icon(Icons.tire_repair_rounded, size: 40, color: t.textMuted.withOpacity(0.3)),
                      const SizedBox(height: 8),
                      Text('No jobs recorded yet', style: TextStyle(color: t.textMuted, fontSize: 12)),
                    ]),
                  ))
                else
                  ...jobs.take(8).map((j) => _jobRow(j, t)),
              ],
            )),
          ],
        ),
      ),
    );
  }

  Widget _stat(String label, int value, IconData icon, Color color, t) => Container(
    padding: const EdgeInsets.all(14),
    decoration: BoxDecoration(
      color: t.card,
      borderRadius: BorderRadius.circular(14),
      border: Border.all(color: color.withOpacity(0.2)),
    ),
    child: Row(
      children: [
        Container(
          width: 38, height: 38,
          decoration: BoxDecoration(color: color.withOpacity(0.12), borderRadius: BorderRadius.circular(9)),
          child: Icon(icon, size: 20, color: color),
        ),
        const SizedBox(width: 10),
        Expanded(child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text('$value', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: color, height: 1)),
            Text(label, style: TextStyle(fontSize: 10, color: t.textMuted)),
          ],
        )),
      ],
    ),
  );

  Widget _pieCard(int done, int active, int cancelled, t) => _card(t, child: Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      _cardTitle('📊 Job Status', t),
      const SizedBox(height: 14),
      SizedBox(
        height: 200,
        child: (done + active + cancelled) == 0
            ? Center(child: Text('No data yet', style: TextStyle(color: t.textMuted, fontSize: 12)))
            : PieChart(PieChartData(
                sections: [
                  if (done > 0)      PieChartSectionData(value: done.toDouble(),      color: const Color(0xFF22c55e), title: 'Solved\n$done',    radius: 65, titleStyle: const TextStyle(fontSize: 10, color: Colors.white, fontWeight: FontWeight.w700)),
                  if (active > 0)    PieChartSectionData(value: active.toDouble(),    color: const Color(0xFFf97316), title: 'Active\n$active',  radius: 65, titleStyle: const TextStyle(fontSize: 10, color: Colors.white, fontWeight: FontWeight.w700)),
                  if (cancelled > 0) PieChartSectionData(value: cancelled.toDouble(), color: const Color(0xFFef4444), title: 'Cancel\n$cancelled', radius: 65, titleStyle: const TextStyle(fontSize: 10, color: Colors.white, fontWeight: FontWeight.w700)),
                ],
                centerSpaceRadius: 38,
                sectionsSpace: 3,
              )),
      ),
    ],
  ));

  Widget _barCard(List<Map<String, dynamic>> data, t) => _card(t, child: Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      _cardTitle('📈 Monthly Jobs', t),
      const SizedBox(height: 14),
      SizedBox(
        height: 200,
        child: BarChart(BarChartData(
          barGroups: List.generate(12, (i) {
            final d = data[i];
            return BarChartGroupData(x: i, barRods: [
              BarChartRodData(toY: ((d['total'] as int?) ?? 0).toDouble(), color: t.accent.withOpacity(0.7), width: 7, borderRadius: BorderRadius.circular(3)),
              BarChartRodData(toY: ((d['solved'] as int?) ?? 0).toDouble(), color: const Color(0xFF22c55e).withOpacity(0.8), width: 7, borderRadius: BorderRadius.circular(3)),
            ]);
          }),
          titlesData: FlTitlesData(
            bottomTitles: AxisTitles(sideTitles: SideTitles(showTitles: true, getTitlesWidget: (v, _) {
              final idx = v.toInt();
              if (idx < 0 || idx >= data.length) return const SizedBox.shrink();
              return Text(data[idx]['month']?.toString() ?? '', style: TextStyle(fontSize: 9, color: t.textMuted));
            })),
            leftTitles: AxisTitles(sideTitles: SideTitles(showTitles: true, reservedSize: 26, getTitlesWidget: (v, _) => Text('${v.toInt()}', style: TextStyle(fontSize: 9, color: t.textMuted)))),
            topTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
            rightTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
          ),
          gridData: FlGridData(getDrawingHorizontalLine: (_) => FlLine(color: t.accent.withOpacity(0.06), strokeWidth: 1)),
          borderData: FlBorderData(show: false),
        )),
      ),
    ],
  ));

  Widget _serviceRow(String service, int count, int total, t) {
    final pct = total > 0 ? count / total : 0.0;
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
            Text(service, style: TextStyle(fontSize: 12, color: t.text, fontWeight: FontWeight.w500)),
            Text('$count', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: t.accent)),
          ]),
          const SizedBox(height: 5),
          ClipRRect(
            borderRadius: BorderRadius.circular(4),
            child: LinearProgressIndicator(
              value: pct,
              backgroundColor: t.accent.withOpacity(0.1),
              valueColor: AlwaysStoppedAnimation(t.accent),
              minHeight: 5,
            ),
          ),
        ],
      ),
    );
  }

  Widget _jobRow(Job j, t) {
    Color sc; String sl;
    switch (j.status) {
      case JobStatus.solved:     sc = const Color(0xFF22c55e); sl = 'Solved';      break;
      case JobStatus.inProgress: sc = const Color(0xFF3b82f6); sl = 'In Progress'; break;
      case JobStatus.cancelled:  sc = const Color(0xFFef4444); sl = 'Cancelled';   break;
      default:                   sc = const Color(0xFFf97316); sl = 'Pending';
    }
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: t.accent.withOpacity(0.04),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: t.cardBorder),
      ),
      child: Row(
        children: [
          Container(
            width: 36, height: 36,
            decoration: BoxDecoration(color: sc.withOpacity(0.12), borderRadius: BorderRadius.circular(8)),
            child: Icon(Icons.tire_repair_rounded, size: 18, color: sc),
          ),
          const SizedBox(width: 12),
          Expanded(child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(j.clientName, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13, color: t.text)),
              Text('${j.carType}  •  ${j.tireSize}${j.needsPump ? "  •  Pump needed" : ""}', style: TextStyle(fontSize: 11, color: t.textMuted)),
            ],
          )),
          Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
              decoration: BoxDecoration(color: sc.withOpacity(0.12), borderRadius: BorderRadius.circular(20), border: Border.all(color: sc.withOpacity(0.3))),
              child: Text(sl, style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: sc)),
            ),
            const SizedBox(height: 3),
            Text(j.createdAt.toLocal().toString().substring(0, 10), style: TextStyle(fontSize: 10, color: t.textMuted)),
          ]),
        ],
      ),
    );
  }

  Widget _cardTitle(String title, t) => Text(title, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: t.text));

  Widget _card(t, {required Widget child}) => Container(
    width: double.infinity,
    padding: const EdgeInsets.all(20),
    decoration: BoxDecoration(
      color: t.card,
      borderRadius: BorderRadius.circular(16),
      border: Border.all(color: t.cardBorder),
    ),
    child: child,
  );
}
