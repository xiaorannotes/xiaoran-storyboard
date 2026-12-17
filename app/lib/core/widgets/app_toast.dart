import 'dart:async';

import 'package:storyboard/core/material.dart';
import 'package:storyboard/core/theme/app_colors.dart';
import 'package:storyboard/core/theme/app_theme.dart';

import 'app_card.dart';
import 'app_motion.dart';

enum AppToastTone { normal, success, failure }

enum AppToastPosition { top, bottom }

class AppToastAction {
  const AppToastAction({this.label = '撤销', required this.onPressed});

  final String label;
  final VoidCallback onPressed;
}

final _activeToasts = Expando<_ToastEntry>();

/// Shows one toast in the root overlay. A new message replaces the current one.
void showToast(
  BuildContext context,
  String message, {
  AppToastAction? action,
  AppToastTone tone = AppToastTone.normal,
  AppToastPosition position = AppToastPosition.bottom,
  Duration duration = const Duration(seconds: 4),
}) {
  final overlay = Overlay.of(context, rootOverlay: true);
  _activeToasts[overlay]?.dismiss();
  final themes = InheritedTheme.capture(from: context, to: overlay.context);

  late final _ToastEntry toast;
  final entry = OverlayEntry(
    builder: (context) => themes.wrap(
      SafeArea(
        minimum: const EdgeInsets.all(14),
        child: Padding(
          padding: position == AppToastPosition.bottom
              ? EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom)
              : EdgeInsets.zero,
          child: Align(
            alignment: position == AppToastPosition.top
                ? Alignment.topCenter
                : Alignment.bottomCenter,
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: FadeSlideIn(
                child: AppToast(
                  message: message,
                  tone: tone,
                  action: action,
                  onDismiss: toast.dismiss,
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
  toast = _ToastEntry(entry, duration, () => _activeToasts[overlay] = null);
  _activeToasts[overlay] = toast;
  overlay.insert(entry);
}

class _ToastEntry {
  _ToastEntry(this.entry, Duration duration, this.onDismiss) {
    timer = Timer(duration, dismiss);
  }

  final OverlayEntry entry;
  final VoidCallback onDismiss;
  late final Timer timer;
  bool _dismissed = false;

  void dismiss() {
    if (_dismissed) return;
    _dismissed = true;
    timer.cancel();
    entry.remove();
    entry.dispose();
    onDismiss();
  }
}

/// The toast surface. Use [showToast] for placement and automatic dismissal.
class AppToast extends StatelessWidget {
  const AppToast({
    super.key,
    required this.message,
    this.tone = AppToastTone.normal,
    this.action,
    this.onDismiss,
  });

  final String message;
  final AppToastTone tone;
  final AppToastAction? action;
  final VoidCallback? onDismiss;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final (icon, color) = switch (tone) {
      AppToastTone.normal => (Icons.info, c.ink2),
      AppToastTone.success => (Icons.check_circle_outline, c.accent),
      AppToastTone.failure => (Icons.error_outline, c.danger),
    };
    final action = this.action;
    final dismiss = onDismiss;
    final content = Semantics(
      liveRegion: true,
      child: Material(
        color: c.surface,
        borderRadius: BorderRadius.circular(AppTheme.radiusMd),
        child: AppCard(
          borderWidth: 1,
          padding: const EdgeInsetsDirectional.fromSTEB(14, 4, 4, 4),
          child: Row(
            children: [
              Icon(icon, color: color, size: 18),
              const SizedBox(width: 8),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 8),
                  child: Text(
                    message,
                    style: Theme.of(context).textTheme.bodyMedium,
                  ),
                ),
              ),
              if (action != null)
                TextButton(
                  style: TextButton.styleFrom(foregroundColor: c.accentBlue),
                  onPressed: () {
                    dismiss?.call();
                    action.onPressed();
                  },
                  child: Text(action.label),
                ),
              if (dismiss != null)
                IconButton(
                  icon: const Icon(Icons.close),
                  iconSize: 16,
                  color: c.ink2,
                  tooltip: '关闭提示',
                  onPressed: dismiss,
                ),
            ],
          ),
        ),
      ),
    );
    if (dismiss == null) return content;
    return Dismissible(
      key: ValueKey(message),
      direction: DismissDirection.horizontal,
      resizeDuration: null,
      movementDuration: AppMotion.isReduced(context)
          ? Duration.zero
          : AppMotion.durationFast,
      onDismissed: (_) => dismiss(),
      child: content,
    );
  }
}
