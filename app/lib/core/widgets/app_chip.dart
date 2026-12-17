import 'package:storyboard/core/material.dart';
import 'package:storyboard/core/theme/app_colors.dart';
import 'package:storyboard/core/theme/app_theme.dart';

class AppChip extends StatelessWidget {
  const AppChip({
    super.key,
    required this.label,
    this.selected = false,
    this.onSelected,
    this.onDeleted,
  }) : assert(onSelected == null || onDeleted == null);

  final String label;
  final bool selected;
  final ValueChanged<bool>? onSelected;
  final VoidCallback? onDeleted;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final select = onSelected;
    final shape = StadiumBorder(
      side: BorderSide(color: selected ? c.accentBorder : c.border),
    );
    final background = selected ? c.accentSoft : c.surfaceSubtle;
    final label = Text(
      this.label,
      style: Theme.of(context).textTheme.labelMedium?.copyWith(color: c.ink),
    );
    if (select != null || onDeleted != null) {
      final content = Chip(
        label: label,
        onDeleted: onDeleted,
        deleteIcon: const Icon(Icons.close),
        deleteIconColor: c.ink2,
        deleteButtonTooltipMessage: '移除 ${this.label}',
        backgroundColor: background,
        surfaceTintColor: c.surface.withValues(alpha: 0),
        shape: shape,
        side: shape.side,
      );
      if (select == null) return content;
      return Semantics(
        selected: selected,
        button: true,
        child: InkWell(
          customBorder: shape,
          onTap: () => select(!selected),
          child: content,
        ),
      );
    }
    return DecoratedBox(
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(AppTheme.radiusPill),
        border: Border.fromBorderSide(shape.side),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        child: label,
      ),
    );
  }
}
