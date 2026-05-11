import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/theme_provider.dart';
import '../../providers/jobs_provider.dart';
import '../../models/job.dart';

const _tabs = [
  {'key': 'pending',    'label': 'Pending'},
  {'key': 'inprogress', 'label': 'In Progress'},
  {'key': 'solved',     'label': 'Solved'},
  {'key': 'cancelled',  'label': 'Cancelled'},
];

class JobManagementPage extends StatefulWidget {
  final String initialSearch;
  final VoidCallback? onSearchClear;
  const JobManagementPage({super.key, this.initialSearch = '', this.onSearchClear});
  @override
  State<JobManagementPage> createState() => _JobManagementPageState();
}

class _JobManagementPageState extends State<JobManagementPage> {
  String _tab = 'pending';
  late TextEditingController _searchCtrl;

  @override
  void initState() {
    super.initState();
    _searchCtrl = TextEditingController(text: widget.initialSearch);
  }

  @override
  void dispose() { _searchCtrl.dispose(); super.dispose(); }

  List<Job> _filtered(JobsProvider jp) {
    List<Job> base;
    switch (_tab) {
      case 'pending':    base = jp.pending;    break;
      case 'inprogress': base = jp.inProgress; break;
      case 'solved':     base = jp.solved;     break;
      case 'cancelled':  base = jp.cancelled;  break;
      default:           base = jp.jobs;
    }
    final q = _searchCtrl.text.toLowerCase();
    if (q.isEmpty) return base;
    return base.where((j) =>
        j.clientName.toLowerCase().contains(q) ||
        j.carType.toLowerCase().contains(q) ||
        j.tireSize.toLowerCase().contains(q)).toList();
  }

  Color _tabColor(String key) {
    switch (key) {
      case 'pending':    return const Color(0xFFf97316);
      case 'inprogress': return const Color(0xFF3b82f6);
      case 'solved':     return const Color(0xFF22c55e);
      case 'cancelled':  return const Color(0xFFef4444);
      default:           return const Color(0xFFf97316);
    }
  }

  String _tabTitle() {
    switch (_tab) {
      case 'pending':    return 'Pending';
      case 'inprogress': return 'In Progress';
      case 'solved':     return 'Solved';
      case 'cancelled':  return 'Cancelled';
      default:           return '';
    }
  }

  @override
  Widget build(BuildContext context) {
    final t  = context.watch<ThemeProvider>().theme;
    final jp = context.watch<JobsProvider>();
    final filtered = _filtered(jp);
    final counts = {
      'pending':    jp.pending.length,
      'inprogress': jp.inProgress.length,
      'solved':     jp.solved.length,
      'cancelled':  jp.cancelled.length,
    };
    final isActionTab = _tab == 'pending' || _tab == 'inprogress';

    return Container(
      color: t.bg,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // ── Page header + tabs ──────────────────────────────────
          Padding(
            padding: const EdgeInsets.fromLTRB(24, 24, 24, 0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Service Records',
                    style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: t.text)),
                const SizedBox(height: 4),
                Text('Manage all tire service records',
                    style: TextStyle(fontSize: 13, color: t.textMuted)),
                const SizedBox(height: 20),
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: _tabs.map((tab) {
                      final active = _tab == tab['key'];
                      final tc = _tabColor(tab['key']!);
                      return GestureDetector(
                        onTap: () => setState(() {
                          _tab = tab['key']!;
                          _searchCtrl.clear();
                        }),
                        child: AnimatedContainer(
                          duration: const Duration(milliseconds: 150),
                          margin: const EdgeInsets.only(right: 8),
                          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
                          decoration: BoxDecoration(
                            color: active ? tc.withOpacity(0.12) : t.card,
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(
                                color: active ? tc.withOpacity(0.45) : t.cardBorder),
                          ),
                          child: Row(children: [
                            Text(tab['label']!,
                                style: TextStyle(
                                    fontSize: 13,
                                    fontWeight: FontWeight.w700,
                                    color: active ? tc : t.textMuted)),
                            const SizedBox(width: 8),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                              decoration: BoxDecoration(
                                color: active ? tc.withOpacity(0.2) : t.cardBorder,
                                borderRadius: BorderRadius.circular(20),
                              ),
                              child: Text('${counts[tab['key']]}',
                                  style: TextStyle(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w800,
                                      color: active ? tc : t.textMuted)),
                            ),
                          ]),
                        ),
                      );
                    }).toList(),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // ── Table card ──────────────────────────────────────────
          Expanded(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(24, 0, 24, 24),
              child: Container(
                decoration: BoxDecoration(
                  color: t.card,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: t.cardBorder),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Table toolbar
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                      child: Row(
                        children: [
                          Container(
                              width: 10,
                              height: 10,
                              decoration: BoxDecoration(
                                  color: _tabColor(_tab), shape: BoxShape.circle)),
                          const SizedBox(width: 8),
                          Text(_tabTitle(),
                              style: TextStyle(
                                  fontSize: 13,
                                  fontWeight: FontWeight.w700,
                                  color: t.text)),
                          const Spacer(),
                          SizedBox(
                            width: 220,
                            height: 36,
                            child: TextField(
                              controller: _searchCtrl,
                              onChanged: (_) => setState(() {}),
                              style: TextStyle(fontSize: 13, color: t.text),
                              decoration: InputDecoration(
                                hintText: 'Search client, car, tire...',
                                hintStyle:
                                    TextStyle(color: t.textMuted, fontSize: 12),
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

                    // Table body
                    Expanded(
                      child: filtered.isEmpty
                          ? Center(
                              child: Column(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Icon(Icons.tire_repair_rounded,
                                      size: 44,
                                      color: t.textMuted.withOpacity(0.2)),
                                  const SizedBox(height: 10),
                                  Text('No records found',
                                      style: TextStyle(
                                          color: t.textMuted,
                                          fontSize: 13,
                                          fontStyle: FontStyle.italic)),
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
                                        columns: [
                                          const DataColumn(label: Text('#')),
                                          const DataColumn(label: Text('CLIENT NAME')),
                                          const DataColumn(label: Text('TYPE OF CAR')),
                                          const DataColumn(label: Text('TIRE SIZE')),
                                          const DataColumn(label: Text('PUMP')),
                                          const DataColumn(label: Text('DATE')),
                                          const DataColumn(label: Text('STATUS')),
                                          if (isActionTab) const DataColumn(label: Text('ACTION')),
                                        ],
                                        rows: filtered.asMap().entries.map((e) {
                                          final j = e.value;
                                          return DataRow(cells: [
                                            DataCell(Text('${e.key + 1}')),
                                            DataCell(Text(j.clientName)),
                                            DataCell(Text(j.carType)),
                                            DataCell(Text(j.tireSize)),
                                            DataCell(_pumpBadge(j.needsPump)),
                                            DataCell(Text(j.createdAt.toLocal().toString().substring(0, 10))),
                                            DataCell(_statusBadge(j.status)),
                                            if (isActionTab) DataCell(_actions(context, j, jp)),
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

  Widget _statusBadge(String status) {
    Color c;
    switch (status) {
      case JobStatus.solved:     c = const Color(0xFF22c55e); break;
      case JobStatus.inProgress: c = const Color(0xFF3b82f6); break;
      case JobStatus.cancelled:  c = const Color(0xFFef4444); break;
      default:                   c = const Color(0xFFf97316);
    }
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
          color: c.withOpacity(0.12),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: c.withOpacity(0.3))),
      child: Text(status,
          style: TextStyle(
              fontSize: 11, fontWeight: FontWeight.w700, color: c)),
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

  Widget _actions(BuildContext context, Job j, JobsProvider jp) {
    if (_tab == 'pending') {
      return Row(mainAxisSize: MainAxisSize.min, children: [
        _btn('In Progress', const Color(0xFF3b82f6),
            () => jp.updateStatus(j.id, JobStatus.inProgress)),
        const SizedBox(width: 4),
        _btn('Solved', const Color(0xFF22c55e),
            () => jp.updateStatus(j.id, JobStatus.solved)),
        const SizedBox(width: 4),
        _btn('Cancel', const Color(0xFFef4444),
            () => jp.updateStatus(j.id, JobStatus.cancelled)),
      ]);
    }
    if (_tab == 'inprogress') {
      return Row(mainAxisSize: MainAxisSize.min, children: [
        _btn('Solved', const Color(0xFF22c55e),
            () => jp.updateStatus(j.id, JobStatus.solved)),
        const SizedBox(width: 4),
        _btn('Cancel', const Color(0xFFef4444),
            () => jp.updateStatus(j.id, JobStatus.cancelled)),
      ]);
    }
    return const SizedBox.shrink();
  }

  Widget _btn(String label, Color color, VoidCallback onTap) =>
      OutlinedButton(
        onPressed: onTap,
        style: OutlinedButton.styleFrom(
          padding:
              const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
          minimumSize: Size.zero,
          tapTargetSize: MaterialTapTargetSize.shrinkWrap,
          foregroundColor: color,
          side: BorderSide(color: color.withOpacity(0.4)),
          shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(7)),
        ),
        child: Text(label,
            style: const TextStyle(
                fontSize: 11, fontWeight: FontWeight.w600)),
      );
}
