import 'package:storyboard/core/material.dart';
import 'package:storyboard/core/theme/app_colors.dart';

enum AppAvatarSize { small, medium }

class AppAvatar extends StatelessWidget {
  const AppAvatar({
    super.key,
    required this.name,
    this.image,
    this.background,
    this.size = AppAvatarSize.medium,
  });

  final String name;
  final Color? background;
  final ImageProvider? image;
  final AppAvatarSize size;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final text = Theme.of(context).textTheme;
    final trimmed = name.trim();
    final small = size == AppAvatarSize.small;
    final image = this.image;
    final fallback = Center(
      child: trimmed.isEmpty
          ? Icon(
              Icons.person,
              color: background == null
                  ? c.ink
                  : ThemeData.estimateBrightnessForColor(background!) ==
                        Brightness.dark
                  ? Colors.white
                  : Colors.black,
              size: small ? 16 : 20,
            )
          : FittedBox(
              fit: BoxFit.scaleDown,
              child: Text(
                trimmed.characters.first.toUpperCase(),
                style: (small ? text.labelMedium : text.titleMedium)?.copyWith(
                  color: background == null
                      ? c.ink
                      : ThemeData.estimateBrightnessForColor(background!) ==
                            Brightness.dark
                      ? Colors.white
                      : Colors.black,
                ),
              ),
            ),
    );
    return Semantics(
      label: trimmed.isEmpty ? '头像' : trimmed,
      image: true,
      excludeSemantics: true,
      child: ClipOval(
        child: ColoredBox(
          color: background ?? c.surfaceSubtle,
          child: SizedBox.square(
            dimension: small ? 32 : 44,
            child: image == null
                ? fallback
                : Image(
                    image: image,
                    fit: BoxFit.cover,
                    frameBuilder:
                        (context, child, frame, synchronouslyLoaded) =>
                            frame == null && !synchronouslyLoaded
                            ? fallback
                            : child,
                    errorBuilder: (context, error, stackTrace) => fallback,
                  ),
          ),
        ),
      ),
    );
  }
}
