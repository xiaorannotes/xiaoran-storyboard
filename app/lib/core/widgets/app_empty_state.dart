import 'package:storyboard/core/material.dart';
import 'package:storyboard/core/theme/app_colors.dart';

import 'app_button.dart';

enum AppEmptyStateKind { empty, noResults, error }

class AppEmptyState extends StatelessWidget {
  const AppEmptyState({
    super.key,
    required this.title,
    required this.description,
    this.kind = AppEmptyStateKind.empty,
    this.icon,
    this.actionLabel,
    this.onAction,
  }) : assert(onAction == null || actionLabel != null);

  const AppEmptyState.error({
    super.key,
    required this.title,
    required this.description,
    VoidCallback? onRetry,
    String retryLabel = '重试',
  }) : kind = AppEmptyStateKind.error,
       icon = null,
       actionLabel = retryLabel,
       onAction = onRetry;

  final String title;
  final String description;
  final AppEmptyStateKind kind;
  final IconData? icon;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final text = Theme.of(context).textTheme;
    final fallbackIcon = switch (kind) {
      AppEmptyStateKind.empty => Icons.inbox,
      AppEmptyStateKind.noResults => Icons.search_off,
      AppEmptyStateKind.error => Icons.error_outline,
    };
    return Padding(
      padding: const EdgeInsets.all(18),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon ?? fallbackIcon, color: c.ink2, size: 28),
          const SizedBox(height: 12),
          Text(title, style: text.titleMedium, textAlign: TextAlign.center),
          const SizedBox(height: 4),
          Text(description, style: text.bodySmall, textAlign: TextAlign.center),
          if (onAction != null && actionLabel != null) ...[
            const SizedBox(height: 12),
            AppButton(
              label: actionLabel!,
              onPressed: onAction,
              variant: AppButtonVariant.outline,
            ),
          ],
        ],
      ),
    );
  }
}
