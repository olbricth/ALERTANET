import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/theme_provider.dart';
import '../providers/jobs_provider.dart';

class NotificationBell extends StatefulWidget {
  final int count;
  const NotificationBell({super.key, required this.count});
  @override
  State<NotificationBell> createState() => _NotificationBellState();
}

class _NotificationBellState extends State<NotificationBell> {
  bool _open = false;

  @override
  Widget build(BuildContext context) {
    final t = context.watch<ThemeProvider>().theme;
    final active = context.watch<JobsProvider>().pending.take(5).toList();

    return Stack(
      clipBehavior: Clip.none,
      children: [
        IconButton(
          icon: Icon(Icons.notifications_rounded, color: t.navText, size: 20),
          onPressed: () => setState(() => _open = !_open),
        ),
        if (widget.count > 0)
          Positioned(
            top: 6, right: 6,
            child: Container(
              width: 16, height: 16,
              decoration: const BoxDecoration(color: Color(0xFFf97316), shape: BoxShape.circle),
              child: Center(child: Text('${widget.count}', style: const TextStyle(color: Colors.white, fontSize: 9, fontWeight: FontWeight.w800))),
            ),
          ),
        if (_open)
          Positioned(
            top: 42, right: 0,
            child: Material(
              elevation: 12,
              borderRadius: BorderRadius.circular(14),
              color: Colors.transparent,
              child: Container(
                width: 300,
                decoration: BoxDecoration(
                  color: t.card,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: t.accent.withOpacity(0.2)),
                  boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.4), blurRadius: 20)],
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                      decoration: BoxDecoration(
                        color: t.accent.withOpacity(0.08),
                        borderRadius: const BorderRadius.only(topLeft: Radius.circular(14), topRight: Radius.circular(14)),
                        border: Border(bottom: BorderSide(color: t.cardBorder)),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('Pending Jobs', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: t.accent)),
                          GestureDetector(onTap: () => setState(() => _open = false), child: Icon(Icons.close, size: 14, color: t.textMuted)),
                        ],
                      ),
                    ),
                    if (active.isEmpty)
                      Padding(
                        padding: const EdgeInsets.all(16),
                        child: Text('No pending jobs', style: TextStyle(fontSize: 12, color: t.textMuted)),
                      )
                    else
                      ...active.map((j) => Container(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                        decoration: BoxDecoration(border: Border(bottom: BorderSide(color: t.cardBorder))),
                        child: Row(
                          children: [
                            Icon(Icons.tire_repair_rounded, size: 14, color: t.accent),
                            const SizedBox(width: 8),
                            Expanded(child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(j.clientName, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: t.text)),
                                Text('${j.carType} • ${j.tireSize}', style: TextStyle(fontSize: 10, color: t.textMuted)),
                              ],
                            )),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                              decoration: BoxDecoration(color: const Color(0xFFf97316).withOpacity(0.15), borderRadius: BorderRadius.circular(6)),
                              child: const Text('Pending', style: TextStyle(fontSize: 9, fontWeight: FontWeight.w700, color: Color(0xFFf97316))),
                            ),
                          ],
                        ),
                      )),
                  ],
                ),
              ),
            ),
          ),
      ],
    );
  }
}
