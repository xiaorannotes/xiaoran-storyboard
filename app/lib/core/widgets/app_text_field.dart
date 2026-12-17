import 'package:storyboard/core/material.dart';
import 'package:storyboard/core/theme/app_colors.dart';
import 'package:storyboard/core/theme/app_theme.dart';

class AppTextField extends StatelessWidget {
  const AppTextField({
    super.key,
    required this.label,
    this.controller,
    this.onChanged,
    this.hintText,
    this.helperText,
    this.errorText,
    this.maxLines = 1,
    this.keyboardType,
    this.enabled = true,
    this.obscure = false,
  });

  final String label;
  final TextEditingController? controller;
  final ValueChanged<String>? onChanged;
  final String? hintText;
  final String? helperText;
  final String? errorText;
  final int? maxLines;
  final TextInputType? keyboardType;
  final bool enabled;
  final bool obscure;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final text = Theme.of(context).textTheme;
    final errorBorder = OutlineInputBorder(
      borderRadius: BorderRadius.circular(AppTheme.radiusSm),
      borderSide: BorderSide(color: c.danger),
    );
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ExcludeSemantics(child: Text(label, style: text.labelLarge)),
        const SizedBox(height: 6),
        Semantics(
          label: label,
          child: TextField(
            controller: controller,
            obscureText: obscure,
            enabled: enabled,
            onChanged: onChanged,
            maxLines: maxLines,
            keyboardType: keyboardType,
            decoration: InputDecoration(
              hintText: hintText,
              helperText: helperText,
              helperMaxLines: 3,
              errorText: errorText,
              errorMaxLines: 3,
              errorStyle: text.bodySmall?.copyWith(color: c.danger),
              errorBorder: errorBorder,
              focusedErrorBorder: errorBorder,
            ),
          ),
        ),
      ],
    );
  }
}
