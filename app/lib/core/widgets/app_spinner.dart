import 'package:storyboard/core/material.dart';
import 'package:storyboard/core/theme/app_colors.dart';

import 'app_motion.dart';

enum AppSpinnerSize { small, medium }

class AppSpinner extends StatefulWidget {
  const AppSpinner({
    super.key,
    this.size = AppSpinnerSize.medium,
    this.color,
    this.semanticsLabel = '加载中',
  });

  final AppSpinnerSize size;
  final Color? color;
  final String? semanticsLabel;

  @override
  State<AppSpinner> createState() => _AppSpinnerState();
}

class _AppSpinnerState extends State<AppSpinner>
    with SingleTickerProviderStateMixin {
  late final _spin = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 350),
  );
  late final _turns = _spin.drive(CurveTween(curve: AppMotion.curve));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (AppMotion.isReduced(context)) {
      _spin.reset();
    } else if (!_spin.isAnimating) {
      _spin.repeat();
    }
  }

  @override
  void dispose() {
    _spin.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Semantics(
    label: widget.semanticsLabel,
    child: RotationTransition(
      turns: _turns,
      child: Icon(
        Icons.refresh,
        size: widget.size == AppSpinnerSize.small ? 16 : 24,
        color: widget.color ?? context.colors.accent,
      ),
    ),
  );
}
