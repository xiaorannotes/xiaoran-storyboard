import 'dart:ui';

import 'package:storyboard/core/material.dart';

import 'core/theme/app_colors.dart';
import 'core/widgets/app_toast.dart';

export 'package:storyboard/core/material.dart';

export 'api.dart';
export 'core/theme/app_colors.dart';
export 'core/theme/app_theme.dart';
export 'core/widgets/app_button.dart';
export 'core/widgets/app_chip.dart';
export 'core/widgets/app_text_field.dart';
export 'core/widgets/app_empty_state.dart';
export 'core/widgets/app_toast.dart';

void soon(BuildContext context) => showToast(context, '即将推出');
String message(Object e) => e is String ? e : '操作失败，请检查网络或权限后重试';
Future<T?> open<T>(BuildContext context, Widget page) =>
    Navigator.push<T>(context, MaterialPageRoute(builder: (_) => page));

Future<String?> prompt(
  BuildContext context,
  String title, [
  String initial = '',
]) {
  var value = initial;
  return showDialog<String>(
    context: context,
    builder: (ctx) => AlertDialog(
      title: Text(title),
      content: TextFormField(
        initialValue: value,
        autofocus: true,
        onChanged: (s) => value = s,
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(ctx),
          child: const Text('取消'),
        ),
        FilledButton(
          onPressed: () {
            if (value.trim().isNotEmpty) Navigator.pop(ctx, value.trim());
          },
          child: const Text('确定'),
        ),
      ],
    ),
  );
}

Future<bool> confirmDelete(BuildContext context, String item) async =>
    await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text('永久删除$item？'),
        content: const Text('删除后无法恢复。'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('取消'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('删除', style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    ) ??
    false;

Widget glass(BuildContext context, Widget child) {
  final c = context.colors;
  return DecoratedBox(
    decoration: BoxDecoration(
      borderRadius: BorderRadius.circular(60),
      boxShadow: const [
        BoxShadow(
          color: Color(0x13000000),
          blurRadius: 18,
          offset: Offset(0, 5),
        ),
      ],
    ),
    child: ClipRRect(
      borderRadius: BorderRadius.circular(60),
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: 15, sigmaY: 15),
        child: Material(
          color: c.surface.withValues(alpha: .87),
          shape: StadiumBorder(side: BorderSide(color: c.border)),
          child: child,
        ),
      ),
    ),
  );
}

Widget addAction(
  BuildContext context,
  VoidCallback action, {
  IconData icon = Icons.add,
}) => Padding(
  padding: const EdgeInsets.only(right: 16),
  child: glass(context, IconButton(onPressed: action, icon: Icon(icon))),
);
