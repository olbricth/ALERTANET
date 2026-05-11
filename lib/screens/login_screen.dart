import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../providers/theme_provider.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _userCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  bool _showPass = false;
  bool _loading = false;
  String _error = '';

  @override
  void dispose() { _userCtrl.dispose(); _passCtrl.dispose(); super.dispose(); }

  Future<void> _handleLogin() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() { _loading = true; _error = ''; });
    final ok = await context.read<AuthProvider>().login(_userCtrl.text.trim(), _passCtrl.text);
    if (!mounted) return;
    if (ok) {
      Navigator.pushReplacementNamed(context, '/dashboard');
    } else {
      setState(() { _error = 'Invalid username or password.'; _loading = false; });
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.watch<ThemeProvider>().theme;
    final isWide = MediaQuery.of(context).size.width > 720;

    return Scaffold(
      backgroundColor: const Color(0xFF0d0d0d),
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 860),
            child: Container(
              decoration: BoxDecoration(
                color: const Color(0xFF141414),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: const Color(0xFFf97316).withOpacity(0.2)),
                boxShadow: [
                  BoxShadow(color: const Color(0xFFf97316).withOpacity(0.08), blurRadius: 60, spreadRadius: 0),
                  BoxShadow(color: Colors.black.withOpacity(0.6), blurRadius: 40),
                ],
              ),
              child: isWide
                  ? Row(children: [
                      Expanded(flex: 5, child: _formPanel()),
                      Expanded(flex: 4, child: _brandPanel()),
                    ])
                  : _formPanel(),
            ),
          ),
        ),
      ),
    );
  }

  Widget _formPanel() => Padding(
    padding: const EdgeInsets.all(44),
    child: Form(
      key: _formKey,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          // Icon + title
          Row(children: [
            Container(
              width: 40, height: 40,
              decoration: BoxDecoration(color: const Color(0xFFf97316).withOpacity(0.15), borderRadius: BorderRadius.circular(10), border: Border.all(color: const Color(0xFFf97316).withOpacity(0.3))),
              child: const Icon(Icons.tire_repair_rounded, color: Color(0xFFf97316), size: 22),
            ),
            const SizedBox(width: 12),
            const Text('VulcaTrack', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: Color(0xFFf97316), letterSpacing: 0.5)),
          ]),
          const SizedBox(height: 28),
          const Text('Sign in to your account', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: Color(0xFFf1f5f9))),
          const SizedBox(height: 6),
          const Text('Vulcanizing Shop Management System', style: TextStyle(fontSize: 13, color: Color(0xFF64748b))),
          const SizedBox(height: 32),

          if (_error.isNotEmpty) ...[
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              decoration: BoxDecoration(
                color: const Color(0xFFef4444).withOpacity(0.1),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: const Color(0xFFef4444).withOpacity(0.3)),
              ),
              child: Row(children: [
                const Icon(Icons.error_outline, color: Color(0xFFef4444), size: 16),
                const SizedBox(width: 8),
                Text(_error, style: const TextStyle(color: Color(0xFFef4444), fontSize: 13)),
              ]),
            ),
            const SizedBox(height: 20),
          ],

          _fieldLabel('Username'),
          const SizedBox(height: 8),
          _input(controller: _userCtrl, hint: 'Enter your username', validator: (v) => v == null || v.isEmpty ? 'Required' : null),
          const SizedBox(height: 18),
          Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
            _fieldLabel('Password'),
            GestureDetector(
              onTap: () => setState(() => _showPass = !_showPass),
              child: Text(_showPass ? 'Hide' : 'Show', style: const TextStyle(fontSize: 12, color: Color(0xFFf97316))),
            ),
          ]),
          const SizedBox(height: 8),
          _input(controller: _passCtrl, hint: 'Enter your password', obscure: !_showPass, validator: (v) => v == null || v.isEmpty ? 'Required' : null),
          const SizedBox(height: 28),

          SizedBox(
            width: double.infinity,
            height: 48,
            child: ElevatedButton(
              onPressed: _loading ? null : _handleLogin,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFFf97316),
                foregroundColor: Colors.white,
                elevation: 0,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              child: _loading
                  ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                  : const Text('Sign In', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15, letterSpacing: 0.5)),
            ),
          ),
          const SizedBox(height: 24),
          Center(child: Text('Default: admin / Admin@1234', style: TextStyle(fontSize: 11, color: Colors.white.withOpacity(0.2)))),
        ],
      ),
    ),
  );

  Widget _brandPanel() => Container(
    decoration: const BoxDecoration(
      gradient: LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [Color(0xFF1a0a00), Color(0xFF0d0d0d)],
      ),
      borderRadius: BorderRadius.only(topRight: Radius.circular(20), bottomRight: Radius.circular(20)),
    ),
    padding: const EdgeInsets.all(44),
    child: Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Container(
          width: 90, height: 90,
          decoration: BoxDecoration(
            color: const Color(0xFFf97316).withOpacity(0.12),
            shape: BoxShape.circle,
            border: Border.all(color: const Color(0xFFf97316).withOpacity(0.3), width: 2),
          ),
          child: const Icon(Icons.tire_repair_rounded, size: 44, color: Color(0xFFf97316)),
        ),
        const SizedBox(height: 24),
        const Text('VulcaTrack', style: TextStyle(fontSize: 30, fontWeight: FontWeight.w900, color: Color(0xFFf97316), letterSpacing: 1)),
        const SizedBox(height: 10),
        Text('Vulcanizing Shop\nManagement System', style: TextStyle(fontSize: 14, color: Colors.white.withOpacity(0.4), height: 1.7), textAlign: TextAlign.center),
        const SizedBox(height: 36),
        ...[
          ('🔧', 'Track repair jobs'),
          ('🚗', 'Manage vehicles'),
          ('📊', 'View analytics'),
        ].map((item) => Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: Row(children: [
            Text(item.$1, style: const TextStyle(fontSize: 16)),
            const SizedBox(width: 10),
            Text(item.$2, style: TextStyle(fontSize: 13, color: Colors.white.withOpacity(0.5))),
          ]),
        )),
      ],
    ),
  );

  Widget _fieldLabel(String label) => Text(label, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: Color(0xFF94a3b8)));

  Widget _input({required TextEditingController controller, required String hint, bool obscure = false, String? Function(String?)? validator}) =>
      TextFormField(
        controller: controller,
        obscureText: obscure,
        validator: validator,
        style: const TextStyle(fontSize: 14, color: Color(0xFFf1f5f9)),
        decoration: InputDecoration(
          hintText: hint,
          hintStyle: const TextStyle(color: Color(0xFF475569), fontSize: 13),
          filled: true,
          fillColor: const Color(0xFF0d0d0d),
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFF2a2a2a))),
          enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFF2a2a2a))),
          focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFf97316), width: 1.5)),
          contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        ),
      );
}
