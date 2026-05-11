import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/theme_provider.dart';
import '../../providers/jobs_provider.dart';
import '../../models/job.dart';

class ActiveJobsPage extends StatefulWidget {
  const ActiveJobsPage({super.key});
  @override
  State<ActiveJobsPage> createState() => _ActiveJobsPageState();
}

class _ActiveJobsPageState extends State<ActiveJobsPage> {
  final _searchCtrl = TextEditingController();
  @override
  void dispose() { _searchCtrl.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    final t  = context.watch<ThemeProvider>().theme;
    final jp = context.watch<JobsProvider>();
    final q  = _searchCtrl.text.toLowerCase();
    final active = [...jp.pending, ...jp.inProgress]
      ..sort((a, b) => b.createdAt.compareTo(a.createdAt));
    final filtered = active.where((j) =>
        q.isEmpty ||
        j.clientName.toLowerCase().contains(q) ||
        j.carType.toLowerCase().contains(q) ||
        j.tireSize.toLowerCase().contains(q)).toList();

    return Container(
      color: t.bg,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header
          Padding(
            padding: const EdgeInsets.fromLTRB(24, 24, 24, 16),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Active Services',
                  style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: t.text)),
              const SizedBox(height: 4),
              Text('Pending and in-progress tire services',
                  style: TextStyle(fontSize: 13, color: t.textMuted)),
            ]),
          ),

          // Table card
          Expanded(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(24, 0, 24, 24),
              child: Container(
                decoration: BoxDecoration(
                    color: t.card,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: t.cardBorder)),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Toolbar
                    Padding(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 16, vertical: 12),
                      child: Row(
                        children: [
                          Container(
                              width: 10,
                              height: 10,
                              decoration: const BoxDecoration(
                                  color: Color(0xFFf97316),
                                  shape: BoxShape.circle)),
                          const SizedBox(width: 8),
                          Text('Active (${filtered.length})',
                              style: TextStyle(
                                  fontSize: 13,
                                  fontWeight: FontWeight.w700,
                                  color: t.text)),
                          const Spacer(),
                          SizedBox(
                            width: 200,
                            height: 36,
                            child: TextField(
                              controller: _searchCtrl,
                              onChanged: (_) => setState(() {}),
                              style: TextStyle(fontSize: 13, color: t.text),
                              decoration: InputDecoration(
                                hintText: 'Search...',
                                hintStyle: TextStyle(
                                    color: t.textMuted, fontSize: 12),
                                prefixIcon: Icon(Icons.search_rounded,
                                    size: 16, color: t.textMuted),
                                filled: true,
                                fillColor: t.bg,
                                contentPadding: const EdgeInsets.symmetric(
                                    horizontal: 10, vertical: 0),
                                border: OutlineInputBorder(
                                    borderRadius: BorderRadius.circular(8),
                                    borderSide:
                                        BorderSide(color: t.cardBorder)),
                                enabledBorder: OutlineInputBorder(
                                    borderRadius: BorderRadius.circular(8),
                                    borderSide:
                                        BorderSide(color: t.cardBorder)),
                                focusedBorder: OutlineInputBorder(
                                    borderRadius: BorderRadius.circular(8),
                                    borderSide: BorderSide(
                                        color: t.accent, width: 1.5)),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    Divider(height: 1, color: t.cardBorder),

                    // Body
                    Expanded(
                      child: filtered.isEmpty
                          ? Center(
                              child: Column(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Icon(Icons.check_circle_outline_rounded,
                                      size: 48,
                                      color: const Color(0xFF22c55e)
                                          .withOpacity(0.3)),
                                  const SizedBox(height: 10),
                                  Text('No active services',
                                      style: TextStyle(
                                          color: t.textMuted,
                                          fontSize: 13,
                                          fontWeight: FontWeight.w600)),
                                  const SizedBox(height: 4),
                                  Text('All jobs are completed or cancelled.',
                                      style: TextStyle(
                                          color: t.textMuted, fontSize: 11)),
                                ],
                              ),
                            )
                          : Scrollbar(
                              thumbVisibility: true,
                              child: SingleChildScrollView(
                                child: LayoutBuilder(
                                  builder: (ctx, constraints) => SingleChildScrollView(
                                    scrollDirection: Axis.horizontal,
                                    child: ConstrainedBox(
                                      constraints: BoxConstraints(minWidth: constraints.maxWidth),
                                      child: DataTable(
                                        headingRowColor: WidgetStateProperty.all(t.accent.withOpacity(0.05)),
                                        dataRowMinHeight: 52,
                                        dataRowMaxHeight: 60,
                                        columnSpacing: 32,
                                        horizontalMargin: 20,
                                        headingTextStyle: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: t.textMuted, letterSpacing: 0.8),
                                        dataTextStyle: TextStyle(fontSize: 13, color: t.text),
                                        columns: const [
                                          DataColumn(label: Text('#')),
                                          DataColumn(label: Text('CLIENT NAME')),
                                          DataColumn(label: Text('TYPE OF CAR')),
                                          DataColumn(label: Text('TIRE SIZE')),
                                          DataColumn(label: Text('PUMP')),
                                          DataColumn(label: Text('DATE')),
                                          DataColumn(label: Text('STATUS')),
                                          DataColumn(label: Text('ACTION')),
                                        ],
                                        rows: filtered.asMap().entries.map((e) {
                                          final j = e.value;
                                          final isPending = j.status == JobStatus.pending;
                                          final sc = isPending ? const Color(0xFFf97316) : const Color(0xFF3b82f6);
                                          return DataRow(cells: [
                                            DataCell(Text('${e.key + 1}')),
                                            DataCell(Text(j.clientName)),
                                            DataCell(Text(j.carType)),
                                            DataCell(Text(j.tireSize)),
                                            DataCell(_pumpBadge(j.needsPump)),
                                            DataCell(Text(j.createdAt.toLocal().toString().substring(0, 10))),
                                            DataCell(Container(
                                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                              decoration: BoxDecoration(color: sc.withOpacity(0.12), borderRadius: BorderRadius.circular(20), border: Border.all(color: sc.withOpacity(0.3))),
                                              child: Text(j.status, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: sc)),
                                            )),
                                            DataCell(OutlinedButton(
                                              onPressed: () => jp.updateStatus(j.id, isPending ? JobStatus.inProgress : JobStatus.solved),
                                              style: OutlinedButton.styleFrom(
                                                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                                                minimumSize: Size.zero,
                                                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                                                foregroundColor: isPending ? const Color(0xFF3b82f6) : const Color(0xFF22c55e),
                                                side: BorderSide(color: (isPending ? const Color(0xFF3b82f6) : const Color(0xFF22c55e)).withOpacity(0.4)),
                                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(7)),
                                              ),
                                              child: Text(isPending ? 'Start' : 'Mark Solved', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600)),
                                            )),
                                          ]);
                                        }).toList(),
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _pumpBadge(bool needed) => Row(
    mainAxisSize: MainAxisSize.min,
    children: [
      Icon(Icons.air_rounded,
          size: 13,
          color: needed
              ? const Color(0xFF3b82f6)
              : const Color(0xFF64748b)),
      const SizedBox(width: 4),
      Text(needed ? 'Yes' : 'No',
          style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: needed
                  ? const Color(0xFF3b82f6)
                  : const Color(0xFF64748b))),
    ],
  );
}
