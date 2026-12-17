import 'package:storyboard/core/material.dart';
import 'package:storyboard/core/theme/app_colors.dart';

import 'app_spinner.dart';

enum AppButtonVariant { primary, secondary, outline, ghost, danger }

enum AppButtonSize { large, medium, small }

class AppButton extends StatelessWidget {
  const AppButton({
    super.key,
    required this.label,
    this.onPressed,
    this.variant = AppButtonVariant.primary,
    this.size = AppButtonSize.medium,
    this.loading = false,
    this.disabled = false,
    this.icon,
  });

  final String label;
  final VoidCallback? onPressed;
  final AppButtonVariant variant;
  final AppButtonSize size;
  final bool loading;
  final bool disabled;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final text = Theme.of(context).textTheme;
    final (background, foreground) = switch (variant) {
      AppButtonVariant.primary => (c.btnPrimaryBg, c.btnPrimaryInk),
      AppButtonVariant.secondary => (c.btnSecondaryBg, c.btnSecondaryInk),
      AppButtonVariant.outline || AppButtonVariant.ghost => (null, c.ink),
      AppButtonVariant.danger => (c.danger, c.switchThumb),
    };
    final (height, padding, labelStyle) = switch (size) {
      AppButtonSize.large => (48.0, 20.0, text.labelLarge),
      AppButtonSize.medium => (44.0, 14.0, text.labelLarge),
      AppButtonSize.small => (36.0, 12.0, text.labelMedium),
    };
    final hasFill = background != null;
    final labelColor = loading || disabled || onPressed == null
        ? c.ink3
        : foreground;
    return TextButton(
      onPressed: loading || disabled ? null : onPressed,
      style: TextButton.styleFrom(
        backgroundColor: background,
        disabledBackgroundColor: hasFill ? c.surfaceSubtle : null,
        foregroundColor: foreground,
        disabledForegroundColor: c.ink3,
        overlayColor: foreground,
        minimumSize: Size(0, height),
        padding: EdgeInsets.symmetric(horizontal: padding, vertical: 8),
        textStyle: labelStyle,
        shape: const StadiumBorder(),
        side: variant == AppButtonVariant.outline
            ? BorderSide(color: c.btnSecondaryBorder)
            : BorderSide.none,
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (loading)
            AppSpinner(size: AppSpinnerSize.small, color: labelColor)
          else if (icon != null)
            Icon(icon, size: 16),
          if (loading || icon != null) const SizedBox(width: 8),
          Flexible(child: Text(label, textAlign: TextAlign.center)),
        ],
      ),
    );
  }
}
