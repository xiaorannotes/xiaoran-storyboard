import 'package:storyboard/core/material.dart';
import 'package:storyboard/core/theme/app_colors.dart';
import 'package:storyboard/core/theme/app_theme.dart';

/// Flat Sheying editorial card: clean white (or subtle) surface, crisp corners,
/// no drop shadow, optional hairline border.
class AppCard extends StatelessWidget {
  const AppCard({
    super.key,
    required this.child,
    this.padding,
    this.onTap,
    this.color,
    this.radius,
    this.borderWidth,
    this.borderColor,
    this.shadowOffset = 0.0,
    this.showShadow = false,
  });

  final Widget child;
  final EdgeInsetsGeometry? padding;
  final VoidCallback? onTap;
  final Color? color;
  final double? radius;
  final double? borderWidth;
  final Color? borderColor;
  final double shadowOffset;
  final bool showShadow;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final effectiveRadius = radius ?? AppTheme.radiusMd;
    final effectiveBorder = borderColor != null || borderWidth != null
        ? Border.all(color: borderColor ?? c.border, width: borderWidth ?? 1.0)
        : null;

    final content = Container(
      padding: padding,
      decoration: BoxDecoration(
        color: color ?? c.surface,
        borderRadius: BorderRadius.circular(effectiveRadius),
        border: effectiveBorder,
      ),
      child: child,
    );
    if (onTap == null) return content;
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: onTap,
      child: content,
    );
  }
}

/// Clean 1px solid hairline divider matching v8.2 `.todo-row + .todo-row` & `.setting-row`.
/// Class name preserved for drop-in compatibility across existing pages.
class DashedDivider extends StatelessWidget {
  const DashedDivider({
    super.key,
    this.axis = Axis.horizontal,
    this.color,
    this.thickness = 1.0,
    this.dashLength = 4.5,
    this.dashGap = 3.5,
  });

  final Axis axis;
  final Color? color;
  final double thickness;
  final double dashLength;
  final double dashGap;

  @override
  Widget build(BuildContext context) {
    final lineColor = color ?? context.colors.border;
    if (axis == Axis.horizontal) {
      return Container(
        height: thickness,
        width: double.infinity,
        color: lineColor,
      );
    }
    return Container(
      width: thickness,
      height: double.infinity,
      color: lineColor,
    );
  }
}
