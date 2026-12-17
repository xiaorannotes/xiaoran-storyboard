import 'dart:async';

import 'package:flutter/gestures.dart';
import 'package:storyboard/core/material.dart';

abstract final class AppMotion {
  static const durationFast = Duration(milliseconds: 200);
  static const durationNormal = Duration(milliseconds: 300);
  static const curve = Curves.easeOut;
  static const curveEmphasized = Curves.easeOutCubic;

  static bool isReduced(BuildContext context) =>
      MediaQuery.maybeDisableAnimationsOf(context) ?? false;
}

/// Adds pointer feedback while leaving activation to the child.
class PressScale extends StatefulWidget {
  const PressScale({super.key, required this.child});

  final Widget child;

  @override
  State<PressScale> createState() => _PressScaleState();
}

class _PressScaleState extends State<PressScale>
    with SingleTickerProviderStateMixin {
  late final _scale = AnimationController(
    vsync: this,
    value: 1,
    lowerBound: 0.97,
    duration: AppMotion.durationFast,
  );
  int? _pointer;
  bool _reduced = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _reduced = AppMotion.isReduced(context);
    if (_reduced) {
      _pointer = null;
      _scale.value = 1;
    }
  }

  void _down(PointerDownEvent event) {
    if (!_reduced && _pointer == null && event.buttons == kPrimaryButton) {
      _pointer = event.pointer;
      _scale.animateTo(
        0.97,
        duration: AppMotion.durationFast,
        curve: AppMotion.curve,
      );
    }
  }

  void _release(PointerEvent event) {
    if (_pointer == event.pointer) {
      _pointer = null;
      _scale.animateTo(
        1,
        duration: AppMotion.durationFast,
        curve: AppMotion.curve,
      );
    }
  }

  @override
  void dispose() {
    _scale.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Listener(
    onPointerDown: _down,
    onPointerUp: _release,
    onPointerCancel: _release,
    child: AnimatedBuilder(
      animation: _scale,
      child: widget.child,
      builder: (context, child) => Transform.scale(
        scale: _scale.value,
        transformHitTests: false,
        child: child,
      ),
    ),
  );
}

/// Plays once on mount, with a 40 ms delay per stagger index.
class FadeSlideIn extends StatefulWidget {
  const FadeSlideIn({super.key, required this.child, this.staggerIndex = 0})
    : assert(staggerIndex >= 0);

  final Widget child;
  final int staggerIndex;

  @override
  State<FadeSlideIn> createState() => _FadeSlideInState();
}

class _FadeSlideInState extends State<FadeSlideIn>
    with SingleTickerProviderStateMixin {
  late final _controller = AnimationController(
    vsync: this,
    duration: AppMotion.durationNormal,
  );
  late final _progress = _controller.drive(
    CurveTween(curve: AppMotion.curveEmphasized),
  );
  Timer? _delay;
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (AppMotion.isReduced(context)) {
      _delay?.cancel();
      _started = true;
      _controller.value = 1;
    } else if (!_started) {
      _started = true;
      if (widget.staggerIndex == 0) {
        _controller.forward();
      } else {
        _delay = Timer(
          Duration(milliseconds: 40 * widget.staggerIndex),
          _controller.forward,
        );
      }
    }
  }

  @override
  void dispose() {
    _delay?.cancel();
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: _progress,
    child: widget.child,
    builder: (context, child) {
      final visible = _progress.value > 0;
      return IgnorePointer(
        ignoring: !visible,
        child: ExcludeFocus(
          excluding: !visible,
          child: Opacity(
            opacity: _progress.value,
            child: Transform.translate(
              offset: Offset(0, 8 * (1 - _progress.value)),
              child: child,
            ),
          ),
        ),
      );
    },
  );
}

/// Animates changes to the value. Supply a formatter for currency or decimals.
class CountUp extends StatelessWidget {
  const CountUp({super.key, required this.value, this.format, this.style});

  final num value;
  final String Function(double)? format;
  final TextStyle? style;

  String _label(double value) =>
      format?.call(value) ?? value.toStringAsFixed(0);

  @override
  Widget build(BuildContext context) {
    final target = value.toDouble();
    final reduced = AppMotion.isReduced(context);
    return Semantics(
      label: _label(target),
      excludeSemantics: true,
      child: reduced
          ? Text(_label(target), style: style)
          : TweenAnimationBuilder<double>(
              tween: Tween(begin: target, end: target),
              duration: AppMotion.durationNormal,
              curve: AppMotion.curve,
              builder: (context, value, _) => Text(_label(value), style: style),
            ),
    );
  }
}
