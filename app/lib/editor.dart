import 'package:image_picker/image_picker.dart';

import 'common.dart';

Widget reference(String? url, {BoxFit fit = BoxFit.cover}) {
  const fallback = Center(
    child: Icon(Icons.image_outlined, color: Color(0xffa8a8ac)),
  );
  if (url == null || url.isEmpty) return fallback;
  return Image.network(
    Uri.parse(origin).resolve(url).toString(),
    fit: fit,
    errorBuilder: (_, _, _) => fallback,
  );
}

// POST only allocates the row. Keep its id if PATCH needs to be retried.
class ShotDraft {
  ShotDraft(this.path, this.id);
  final String path;
  String? id;
  Future<void> save(Api service, Json body) async {
    if (id == null) {
      final result = await service.request(
        path,
        method: 'POST',
        body: {'count': 1},
      );
      id = result['shots'][0]['id'] as String;
    }
    await service.request('$path/$id', method: 'PATCH', body: body);
  }
}

class Editor extends StatefulWidget {
  final Api service;
  const Editor({
    required this.service,
    super.key,
    required this.path,
    this.shot,
    this.readOnly = false,
  });
  final String path;
  final Json? shot;
  final bool readOnly;
  @override
  State<Editor> createState() => _EditorState();
}

class _EditorState extends State<Editor> {
  static const fields = {
    'shotSize': '景别',
    'cameraMove': '运镜',
    'durationSec': '时长（秒）',
    'visualContent': '画面内容',
    'audioContent': '声音',
    'notes': '备注',
  };
  static const defaults = {
    'shotSize': '中景',
    'cameraMove': '固定',
    'durationSec': '3',
  };
  late final draft = ShotDraft(widget.path, widget.shot?['id']);
  late final inputs = {
    for (final key in fields.keys)
      key: TextEditingController(
        text: (widget.shot?[key] ?? defaults[key] ?? '').toString(),
      ),
  };
  late String url = widget.shot?['imageUrl'] ?? '';
  bool busy = false;
  @override
  void dispose() {
    for (final c in inputs.values) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> run(Future<void> Function() action) async {
    if (busy) return;
    setState(() => busy = true);
    try {
      await action();
    } catch (e) {
      if (mounted) {
        showToast(
          context,
          '${widget.shot == null && draft.id != null ? "已创建空镜头，请重试保存。" : ""}${message(e)}',
        );
      }
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> pick(ImageSource source) => run(() async {
    final file = await ImagePicker().pickImage(
      source: source,
      maxWidth: 2400,
      imageQuality: 88,
      requestFullMetadata: false,
    );
    if (file == null || !mounted) return;
    final response = await widget.service.request('/upload', file: file.path);
    url = response['url'];
  });
  Future<void> save() => run(() async {
    final seconds = double.tryParse(inputs['durationSec']!.text);
    if (seconds == null || !seconds.isFinite || seconds < 0 || seconds > 3600) {
      throw '时长应在 0 到 3600 秒之间';
    }
    if (inputs['shotSize']!.text.length > 40 ||
        inputs['cameraMove']!.text.length > 40) {
      throw '景别和运镜各限 40 字';
    }
    await draft.save(widget.service, {
      for (final entry in inputs.entries) entry.key: entry.value.text,
      'durationSec': seconds,
      'imageUrl': url,
    });
    if (mounted) Navigator.pop(context, true);
  });
  @override
  Widget build(BuildContext context) => PopScope(
    canPop: !busy,
    child: Scaffold(
      appBar: AppBar(
        title: Text(
          widget.shot == null ? '新建镜头' : '镜头${widget.shot!["shotNumber"]}',
        ),
      ),
      bottomNavigationBar: widget.readOnly
          ? null
          : SafeArea(
              minimum: const EdgeInsets.fromLTRB(20, 8, 20, 16),
              child: AppButton(label: "保存", onPressed: save, loading: busy),
            ),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            Container(
              height: 200,
              clipBehavior: Clip.antiAlias,
              decoration: BoxDecoration(
                color: context.colors.surfaceSubtle,
                borderRadius: BorderRadius.circular(14),
              ),
              child: reference(url, fit: BoxFit.contain),
            ),
            if (!widget.readOnly)
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  TextButton.icon(
                    onPressed: busy ? null : () => pick(ImageSource.gallery),
                    icon: const Icon(Icons.photo_outlined),
                    label: const Text('相册'),
                  ),
                  TextButton.icon(
                    onPressed: busy ? null : () => pick(ImageSource.camera),
                    icon: const Icon(Icons.camera_alt_outlined),
                    label: const Text('拍照'),
                  ),
                ],
              ),
            if (busy) const LinearProgressIndicator(),
            for (final e in fields.entries)
              Padding(
                padding: const EdgeInsets.only(top: 16),
                child: AppTextField(
                  label: e.value,
                  enabled: !widget.readOnly && !busy,
                  controller: inputs[e.key],
                  maxLines: defaults.containsKey(e.key) ? 1 : 3,
                  keyboardType: e.key == 'durationSec'
                      ? const TextInputType.numberWithOptions(decimal: true)
                      : null,
                ),
              ),
          ],
        ),
      ),
    ),
  );
}
