import 'package:storyboard/core/material.dart';
import 'package:storyboard/core/theme/app_colors.dart';
import 'package:storyboard/core/theme/app_theme.dart';

/// A single-title navigation row in the settings card layout.
class AppNavigationRow extends StatelessWidget {
  const AppNavigationRow({
    super.key,
    required this.icon,
    required this.title,
    required this.onTap,
  });

  final IconData icon;
  final String title;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final colors = context.colors;
    return Semantics(
      button: true,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 13),
          child: Row(
            children: [
              Container(
                width: 32,
                height: 32,
                decoration: BoxDecoration(
                  color: colors.surfaceSubtle,
                  borderRadius: BorderRadius.circular(AppTheme.radiusSm),
                ),
                child: Icon(icon, size: 16, color: colors.ink),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  title,
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: Theme.of(context)
                        .textTheme
                        .labelSmall
                        ?.fontWeight,
                    color: colors.ink,
                  ),
                ),
              ),
              const SizedBox(width: 4),
              Icon(Icons.chevron_right, size: 14, color: colors.ink3),
            ],
          ),
        ),
      ),
    );
  }
}
