import 'package:storyboard/core/material.dart';

import 'app_colors.dart';

const gold = Color(0xffffc91a);
final themeMode = ValueNotifier(ThemeMode.system);

class AppTheme {
  static const double radiusSm = 8, radiusMd = 10, radiusPill = 999;
  static ThemeData build(Brightness brightness) {
    final dark = brightness == Brightness.dark;
    final c = dark ? AppColors.dark : AppColors.light;
    final scheme =
        ColorScheme.fromSeed(seedColor: c.ink, brightness: brightness).copyWith(
          primary: c.ink,
          onPrimary: c.bg,
          surface: c.bg,
          onSurface: c.ink,
          secondary: c.ink,
        );
    return ThemeData(
      colorScheme: scheme,
      extensions: [c],
      scaffoldBackgroundColor: c.bg,
      appBarTheme: AppBarTheme(
        backgroundColor: c.bg,
        surfaceTintColor: Colors.transparent,
        titleTextStyle: TextStyle(
          fontSize: 22,
          color: c.ink,
          fontWeight: FontWeight.w600,
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: c.surfaceSubtle,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide.none,
        ),
      ),
    );
  }
}
