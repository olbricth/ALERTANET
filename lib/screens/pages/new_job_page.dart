import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../../providers/theme_provider.dart';
import '../../providers/jobs_provider.dart';
import '../../models/job.dart';

class NewJobPage extends StatefulWidget {
  const NewJobPage({super.key});
  @override
  State<NewJobPage> createState() => _NewJobPageState();
}

class _NewJobPageState extends State<NewJobPage> {
  final _formKey     = GlobalKey<FormState>();
  final _nameCtrl    = TextEditingController();
  final _notesCtrl   = TextEditingController();
  String _carType    = kCarTypes.first;
  String _tireSize   = kTireSizes.first;
  bool   _needsPump  = false;

  @override
  void dispose() {
    _nameCtrl.dispose();
    _notesCtrl.dispose();
    super.dispose();
  }

  void _submit() {
    if (!_formKey.currentState!.validate()) return;
    context.read<JobsProvider>().addJob(Job(
      id: DateTime.now().millisecondsSinceEpoch,
      clientName: _nameCtrl.text.trim(),
      carType: _carType,
      tireSize: _tireSize,
      needsPump: _needsPump,
      notes: _notesCtrl.text.trim(),
      status: JobStatus.pending,
      createdAt: DateTime.now(),
    ));
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: const Row(children: [
        Icon(Icons.check_circle_rounded, color: Colors.white, size: 16),
        SizedBox(width: 8),
        Text('Service record added!'),
      ]),
      backgroundColor: const Color(0xFF22c55e),
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
    ));
    _nameCtrl.clear();
    _notesCtrl.clear();
    setState(() {
      _carType   = kCarTypes.first;
      _tireSize  = kTireSizes.first;
      _needsPump = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final t   = context.watch<ThemeProvider>().theme;
    final now = DateFormat('MMMM d, yyyy  hh:mm a').format(DateTime.now());

    return Container(
      color: t.bg,
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header
            Row(children: [
              Container(
                width: 38, height: 38,
                decoration: BoxDecoration(
                  color: t.accent.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Icon(Icons.tire_repair_rounded, color: t.accent, size: 20),
              ),
              const SizedBox(width: 12),
              Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('New Tire Service', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: t.text)),
                Text('Fill in the details below', style: TextStyle(fontSize: 13, color: t.textMuted)),
              ]),
            ]),
            const SizedBox(height: 28),

            ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 560),
              child: Container(
                padding: const EdgeInsets.all(28),
                decoration: BoxDecoration(
                  color: t.card,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: t.cardBorder),
                ),
                child: Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [

                      // Client Name
                      _label('Client Name', t),
                      const SizedBox(height: 6),
                      TextFormField(
                        controller: _nameCtrl,
                        style: TextStyle(fontSize: 14, color: t.text),
                        validator: (v) => v == null || v.isEmpty ? 'Required' : null,
                        decoration: _inputDeco('e.g. Juan dela Cruz', t),
                      ),
                      const SizedBox(height: 18),

                      // Type of Car
                      _label('Type of Car', t),
                      const SizedBox(height: 6),
                      DropdownButtonFormField<String>(
                        value: _carType,
                        onChanged: (v) => setState(() => _carType = v!),
                        style: TextStyle(fontSize: 14, color: t.text),
                        dropdownColor: t.card,
                        decoration: _inputDeco('', t),
                        items: kCarTypes.map((c) => DropdownMenuItem(
                          value: c,
                          child: Text(c, style: TextStyle(fontSize: 14, color: t.text)),
                        )).toList(),
                      ),
                      const SizedBox(height: 18),

                      // Tire Size
                      _label('Size of Tire', t),
                      const SizedBox(height: 6),
                      DropdownButtonFormField<String>(
                        value: _tireSize,
                        onChanged: (v) => setState(() => _tireSize = v!),
                        style: TextStyle(fontSize: 14, color: t.text),
                        dropdownColor: t.card,
                        decoration: _inputDeco('', t),
                        items: kTireSizes.map((s) => DropdownMenuItem(
                          value: s,
                          child: Text(s, style: TextStyle(fontSize: 14, color: t.text)),
                        )).toList(),
                      ),
                      const SizedBox(height: 18),

                      // Pump needed
                      GestureDetector(
                        onTap: () => setState(() => _needsPump = !_needsPump),
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                          decoration: BoxDecoration(
                            color: _needsPump ? t.accent.withOpacity(0.08) : t.bg,
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(
                              color: _needsPump ? t.accent.withOpacity(0.5) : t.cardBorder,
                              width: _needsPump ? 1.5 : 1,
                            ),
                          ),
                          child: Row(children: [
                            AnimatedContainer(
                              duration: const Duration(milliseconds: 150),
                              width: 20, height: 20,
                              decoration: BoxDecoration(
                                color: _needsPump ? t.accent : Colors.transparent,
                                borderRadius: BorderRadius.circular(5),
                                border: Border.all(color: _needsPump ? t.accent : t.textMuted, width: 1.5),
                              ),
                              child: _needsPump
                                  ? const Icon(Icons.check_rounded, size: 14, color: Colors.white)
                                  : null,
                            ),
                            const SizedBox(width: 12),
                            Icon(Icons.air_rounded, size: 18, color: _needsPump ? t.accent : t.textMuted),
                            const SizedBox(width: 8),
                            Text(
                              'Pump for tire needed',
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w600,
                                color: _needsPump ? t.accent : t.text,
                              ),
                            ),
                          ]),
                        ),
                      ),
                      const SizedBox(height: 18),

                      // Date (readonly)
                      _label('Date & Time', t),
                      const SizedBox(height: 6),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
                        decoration: BoxDecoration(
                          color: t.bg,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: t.cardBorder),
                        ),
                        child: Text(now, style: TextStyle(fontSize: 13, color: t.textMuted)),
                      ),
                      const SizedBox(height: 18),

                      // Notes
                      _label('Notes (optional)', t),
                      const SizedBox(height: 6),
                      TextFormField(
                        controller: _notesCtrl,
                        maxLines: 3,
                        style: TextStyle(fontSize: 14, color: t.text),
                        decoration: _inputDeco('Any additional notes...', t),
                      ),
                      const SizedBox(height: 28),

                      SizedBox(
                        width: double.infinity,
                        height: 50,
                        child: ElevatedButton.icon(
                          onPressed: _submit,
                          icon: const Icon(Icons.add_circle_rounded, size: 18),
                          label: const Text('Add Service Record', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: t.accent,
                            foregroundColor: Colors.white,
                            elevation: 0,
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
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
      ),
    );
  }

  Widget _label(String text, t) => Text(
    text,
    style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: t.textMuted),
  );

  InputDecoration _inputDeco(String hint, t) => InputDecoration(
    hintText: hint,
    hintStyle: TextStyle(color: t.textMuted, fontSize: 13),
    filled: true,
    fillColor: t.bg,
    border: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: BorderSide(color: t.cardBorder)),
    enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: BorderSide(color: t.cardBorder)),
    focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: BorderSide(color: t.accent, width: 1.5)),
    contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
  );
}
