import 'package:storyboard/core/material.dart';
import 'package:storyboard/core/theme/app_colors.dart';

import 'app_motion.dart';

/// Page-level tabs. The caller displays the page matching [index].
class AppTabs extends StatelessWidget {
  const AppTabs({
    super.key,
    required this.labels,
    required this.index,
    this.onChanged,
  }) : assert(index >= 0),
       assert(index < labels.length);

  final List<String> labels;
  final int index;
  final ValueChanged<int>? onChanged;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final alignment = AlignmentDirectional(
      labels.length == 1 ? 0 : 2 * index / (labels.length - 1) - 1,
      0,
    );
    final line = FractionallySizedBox(
      widthFactor: 1 / labels.length,
      child: SizedBox(height: 2, child: ColoredBox(color: c.ink)),
    );
    final select = onChanged;
    return DecoratedBox(
      decoration: BoxDecoration(
        border: Border(bottom: BorderSide(color: c.border)),
      ),
      child: Stack(
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              for (var i = 0; i < labels.length; i++)
                Expanded(
                  child: Semantics(
                    selected: index == i,
                    inMutuallyExclusiveGroup: true,
                    child: TextButton(
                      onPressed: select == null
                          ? null
                          : () {
                              if (i != index) select(i);
                            },
                      style: TextButton.styleFrom(
                        foregroundColor: index == i ? c.ink : c.ink2,
                        disabledForegroundColor: c.ink3,
                        minimumSize: const Size(0, 44),
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 8,
                        ),
                        shape: const RoundedRectangleBorder(),
                      ),
                      child: Text(labels[i], textAlign: TextAlign.center),
                    ),
                  ),
                ),
            ],
          ),
          PositionedDirectional(
            start: 0,
            end: 0,
            bottom: 0,
            child: IgnorePointer(
              child: AppMotion.isReduced(context)
                  ? Align(alignment: alignment, child: line)
                  : AnimatedAlign(
                      alignment: alignment,
                      duration: AppMotion.durationNormal,
                      curve: AppMotion.curve,
                      child: line,
                    ),
            ),
          ),
        ],
      ),
    );
  }
}
