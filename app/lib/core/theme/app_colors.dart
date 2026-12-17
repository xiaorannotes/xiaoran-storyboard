import 'package:storyboard/core/material.dart';

/// Design tokens matching `ui-design/index-v8.2-sheying.html`
/// (Sheying Minimal Editorial — monochrome neutral foundation + green & blue accents).
@immutable
class AppColors extends ThemeExtension<AppColors> {
  const AppColors({
    required this.bg,
    required this.surface,
    required this.surfaceSubtle,
    required this.surfaceTile,
    required this.border,
    required this.divider,
    required this.lineSoft,
    required this.shadow,
    required this.ink,
    required this.ink2,
    required this.ink3,
    required this.ink4,
    required this.btnPrimaryBg,
    required this.btnPrimaryInk,
    required this.btnSecondaryBg,
    required this.btnSecondaryBorder,
    required this.btnSecondaryInk,
    required this.accent,
    required this.accentSoft,
    required this.accentBorder,
    required this.accentBlue,
    required this.accentBlueSoft,
    required this.honey,
    required this.honeySoft,
    required this.sage,
    required this.sageSoft,
    required this.sky,
    required this.skySoft,
    required this.lavender,
    required this.lavenderSoft,
    required this.hm0,
    required this.hm1,
    required this.hm2,
    required this.hm3,
    required this.hm4,
    required this.hmToday,
    required this.switchOff,
    required this.switchOn,
    required this.switchThumb,
    required this.danger,
  });

  final Color bg;
  final Color surface;
  final Color surfaceSubtle;
  final Color surfaceTile;
  final Color border;
  final Color divider;
  final Color lineSoft;
  final Color shadow;
  final Color ink;
  final Color ink2;
  final Color ink3;
  final Color ink4;

  final Color btnPrimaryBg;
  final Color btnPrimaryInk;
  final Color btnSecondaryBg;
  final Color btnSecondaryBorder;
  final Color btnSecondaryInk;

  /// Primary accent: green (#168F4E light / #22B565 dark).
  final Color accent;
  final Color accentSoft;
  final Color accentBorder;

  /// Secondary accent: blue (#246BCE light / #4D91EE dark).
  final Color accentBlue;
  final Color accentBlueSoft;

  // Legacy semantic aliases mapped to the v8.2 monochrome / green / blue system.
  final Color honey;
  final Color honeySoft;
  final Color sage;
  final Color sageSoft;
  final Color sky;
  final Color skySoft;
  final Color lavender;
  final Color lavenderSoft;

  /// Pure green heatmap scale (level 0..4 + today).
  final Color hm0;
  final Color hm1;
  final Color hm2;
  final Color hm3;
  final Color hm4;
  final Color hmToday;

  final Color switchOff;
  final Color switchOn;
  final Color switchThumb;

  /// Reserved strictly for delete / destructive actions.
  final Color danger;

  /// Sheying Minimal Editorial (v8.2) light palette.
  static const light = AppColors(
    bg: Color(0xFFFFFFFF),
    surface: Color(0xFFFFFFFF),
    surfaceSubtle: Color(0xFFF2F2F2),
    surfaceTile: Color(0xFFEDEDED),
    border: Color(0xFFEBEBEB),
    divider: Color(0xFFE0E0E0),
    lineSoft: Color(0xFFEBEBEB),
    shadow: Color(0x00000000),
    ink: Color(0xFF1A1A1C),
    ink2: Color(0xFF555555),
    ink3: Color(0xFFA8A8AC),
    ink4: Color(0xFFC7C7CC),
    btnPrimaryBg: Color(0xFF1A1A1C),
    btnPrimaryInk: Color(0xFFFFFFFF),
    btnSecondaryBg: Color(0xFFF2F2F2),
    btnSecondaryBorder: Color(0xFFE0E0E0),
    btnSecondaryInk: Color(0xFF1A1A1C),
    accent: Color(0xFF168F4E),
    accentSoft: Color(0x1A168F4E),
    accentBorder: Color(0x4D168F4E),
    accentBlue: Color(0xFF246BCE),
    accentBlueSoft: Color(0x1A246BCE),
    honey: Color(0xFF1A1A1C),
    honeySoft: Color(0xFFF2F2F2),
    sage: Color(0xFF168F4E),
    sageSoft: Color(0x1A168F4E),
    sky: Color(0xFF246BCE),
    skySoft: Color(0x1A246BCE),
    lavender: Color(0xFF555555),
    lavenderSoft: Color(0xFFF2F2F2),
    hm0: Color(0xFFEDF3EE),
    hm1: Color(0xFFC6E4CE),
    hm2: Color(0xFF83C99C),
    hm3: Color(0xFF38A163),
    hm4: Color(0xFF166E3D),
    hmToday: Color(0xFF0E502B),
    switchOff: Color(0xFFE0E0E0),
    switchOn: Color(0xFF168F4E),
    switchThumb: Color(0xFFFFFFFF),
    danger: Color(0xFFD93025),
  );

  /// Sheying Minimal Editorial dark palette (neutral dark surfaces, inverted ink, green/blue accents preserved).
  static const dark = AppColors(
    bg: Color(0xFF121214),
    surface: Color(0xFF1C1C1E),
    surfaceSubtle: Color(0xFF262629),
    surfaceTile: Color(0xFF242427),
    border: Color(0xFF2C2C2E),
    divider: Color(0xFF38383A),
    lineSoft: Color(0xFF2C2C2E),
    shadow: Color(0x00000000),
    ink: Color(0xFFF5F5F7),
    ink2: Color(0xFFAEAEB2),
    ink3: Color(0xFFA8A8AC),
    ink4: Color(0xFF58585E),
    btnPrimaryBg: Color(0xFFF5F5F7),
    btnPrimaryInk: Color(0xFF1A1A1C),
    btnSecondaryBg: Color(0xFF262629),
    btnSecondaryBorder: Color(0xFF38383A),
    btnSecondaryInk: Color(0xFFF5F5F7),
    accent: Color(0xFF22B565),
    accentSoft: Color(0x2622B565),
    accentBorder: Color(0x5522B565),
    accentBlue: Color(0xFF4D91EE),
    accentBlueSoft: Color(0x264D91EE),
    honey: Color(0xFFF5F5F7),
    honeySoft: Color(0xFF262629),
    sage: Color(0xFF22B565),
    sageSoft: Color(0x2622B565),
    sky: Color(0xFF4D91EE),
    skySoft: Color(0x264D91EE),
    lavender: Color(0xFFAEAEB2),
    lavenderSoft: Color(0xFF262629),
    hm0: Color(0xFF1E2621),
    hm1: Color(0xFF1A3B28),
    hm2: Color(0xFF22613D),
    hm3: Color(0xFF2D8C56),
    hm4: Color(0xFF3FC176),
    hmToday: Color(0xFF68DF9A),
    switchOff: Color(0xFF3A3A3C),
    switchOn: Color(0xFF22B565),
    switchThumb: Color(0xFFFFFFFF),
    danger: Color(0xFFF26B63),
  );

  Color heatmapColor(int level) {
    switch (level) {
      case 1:
        return hm1;
      case 2:
        return hm2;
      case 3:
        return hm3;
      case 4:
        return hm4;
      case 9:
        return hmToday;
      default:
        return hm0;
    }
  }

  @override
  AppColors copyWith({
    Color? bg,
    Color? surface,
    Color? surfaceSubtle,
    Color? surfaceTile,
    Color? border,
    Color? divider,
    Color? lineSoft,
    Color? shadow,
    Color? ink,
    Color? ink2,
    Color? ink3,
    Color? ink4,
    Color? btnPrimaryBg,
    Color? btnPrimaryInk,
    Color? btnSecondaryBg,
    Color? btnSecondaryBorder,
    Color? btnSecondaryInk,
    Color? accent,
    Color? accentSoft,
    Color? accentBorder,
    Color? accentBlue,
    Color? accentBlueSoft,
    Color? honey,
    Color? honeySoft,
    Color? sage,
    Color? sageSoft,
    Color? sky,
    Color? skySoft,
    Color? lavender,
    Color? lavenderSoft,
    Color? hm0,
    Color? hm1,
    Color? hm2,
    Color? hm3,
    Color? hm4,
    Color? hmToday,
    Color? switchOff,
    Color? switchOn,
    Color? switchThumb,
    Color? danger,
  }) {
    return AppColors(
      bg: bg ?? this.bg,
      surface: surface ?? this.surface,
      surfaceSubtle: surfaceSubtle ?? this.surfaceSubtle,
      surfaceTile: surfaceTile ?? this.surfaceTile,
      border: border ?? this.border,
      divider: divider ?? this.divider,
      lineSoft: lineSoft ?? this.lineSoft,
      shadow: shadow ?? this.shadow,
      ink: ink ?? this.ink,
      ink2: ink2 ?? this.ink2,
      ink3: ink3 ?? this.ink3,
      ink4: ink4 ?? this.ink4,
      btnPrimaryBg: btnPrimaryBg ?? this.btnPrimaryBg,
      btnPrimaryInk: btnPrimaryInk ?? this.btnPrimaryInk,
      btnSecondaryBg: btnSecondaryBg ?? this.btnSecondaryBg,
      btnSecondaryBorder: btnSecondaryBorder ?? this.btnSecondaryBorder,
      btnSecondaryInk: btnSecondaryInk ?? this.btnSecondaryInk,
      accent: accent ?? this.accent,
      accentSoft: accentSoft ?? this.accentSoft,
      accentBorder: accentBorder ?? this.accentBorder,
      accentBlue: accentBlue ?? this.accentBlue,
      accentBlueSoft: accentBlueSoft ?? this.accentBlueSoft,
      honey: honey ?? this.honey,
      honeySoft: honeySoft ?? this.honeySoft,
      sage: sage ?? this.sage,
      sageSoft: sageSoft ?? this.sageSoft,
      sky: sky ?? this.sky,
      skySoft: skySoft ?? this.skySoft,
      lavender: lavender ?? this.lavender,
      lavenderSoft: lavenderSoft ?? this.lavenderSoft,
      hm0: hm0 ?? this.hm0,
      hm1: hm1 ?? this.hm1,
      hm2: hm2 ?? this.hm2,
      hm3: hm3 ?? this.hm3,
      hm4: hm4 ?? this.hm4,
      hmToday: hmToday ?? this.hmToday,
      switchOff: switchOff ?? this.switchOff,
      switchOn: switchOn ?? this.switchOn,
      switchThumb: switchThumb ?? this.switchThumb,
      danger: danger ?? this.danger,
    );
  }

  @override
  AppColors lerp(ThemeExtension<AppColors>? other, double t) {
    if (other is! AppColors) return this;
    return AppColors(
      bg: Color.lerp(bg, other.bg, t)!,
      surface: Color.lerp(surface, other.surface, t)!,
      surfaceSubtle: Color.lerp(surfaceSubtle, other.surfaceSubtle, t)!,
      surfaceTile: Color.lerp(surfaceTile, other.surfaceTile, t)!,
      border: Color.lerp(border, other.border, t)!,
      divider: Color.lerp(divider, other.divider, t)!,
      lineSoft: Color.lerp(lineSoft, other.lineSoft, t)!,
      shadow: Color.lerp(shadow, other.shadow, t)!,
      ink: Color.lerp(ink, other.ink, t)!,
      ink2: Color.lerp(ink2, other.ink2, t)!,
      ink3: Color.lerp(ink3, other.ink3, t)!,
      ink4: Color.lerp(ink4, other.ink4, t)!,
      btnPrimaryBg: Color.lerp(btnPrimaryBg, other.btnPrimaryBg, t)!,
      btnPrimaryInk: Color.lerp(btnPrimaryInk, other.btnPrimaryInk, t)!,
      btnSecondaryBg: Color.lerp(btnSecondaryBg, other.btnSecondaryBg, t)!,
      btnSecondaryBorder: Color.lerp(
        btnSecondaryBorder,
        other.btnSecondaryBorder,
        t,
      )!,
      btnSecondaryInk: Color.lerp(btnSecondaryInk, other.btnSecondaryInk, t)!,
      accent: Color.lerp(accent, other.accent, t)!,
      accentSoft: Color.lerp(accentSoft, other.accentSoft, t)!,
      accentBorder: Color.lerp(accentBorder, other.accentBorder, t)!,
      accentBlue: Color.lerp(accentBlue, other.accentBlue, t)!,
      accentBlueSoft: Color.lerp(accentBlueSoft, other.accentBlueSoft, t)!,
      honey: Color.lerp(honey, other.honey, t)!,
      honeySoft: Color.lerp(honeySoft, other.honeySoft, t)!,
      sage: Color.lerp(sage, other.sage, t)!,
      sageSoft: Color.lerp(sageSoft, other.sageSoft, t)!,
      sky: Color.lerp(sky, other.sky, t)!,
      skySoft: Color.lerp(skySoft, other.skySoft, t)!,
      lavender: Color.lerp(lavender, other.lavender, t)!,
      lavenderSoft: Color.lerp(lavenderSoft, other.lavenderSoft, t)!,
      hm0: Color.lerp(hm0, other.hm0, t)!,
      hm1: Color.lerp(hm1, other.hm1, t)!,
      hm2: Color.lerp(hm2, other.hm2, t)!,
      hm3: Color.lerp(hm3, other.hm3, t)!,
      hm4: Color.lerp(hm4, other.hm4, t)!,
      hmToday: Color.lerp(hmToday, other.hmToday, t)!,
      switchOff: Color.lerp(switchOff, other.switchOff, t)!,
      switchOn: Color.lerp(switchOn, other.switchOn, t)!,
      switchThumb: Color.lerp(switchThumb, other.switchThumb, t)!,
      danger: Color.lerp(danger, other.danger, t)!,
    );
  }
}

extension AppColorsContext on BuildContext {
  AppColors get colors => Theme.of(this).extension<AppColors>()!;
  bool get isPaperLight => Theme.of(this).brightness == Brightness.light;
  Color get monochromeBackground => isPaperLight ? Colors.white : Colors.black;
}
