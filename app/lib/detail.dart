import 'common.dart';
import 'core/widgets/app_tabs.dart';
import 'editor.dart';
import 'viewer.dart';

class Detail extends StatefulWidget {
  final Api service;
  const Detail({super.key, required this.service, required this.project});
  final Json project;
  @override
  State<Detail> createState() => _DetailState();
}

class _DetailState extends State<Detail> {
  late Json project = widget.project;
  String get path => '/projects/${project["id"]}';
  bool get editable => ['OWNER', 'EDITOR'].contains(project['role']);
  List<Json> shots = [];
  final selected = <String>{};
  int tab = 0, revision = 0;
  bool loading = true;
  String? error;
  @override
  void initState() {
    super.initState();
    refresh();
  }

  Future<void> refresh() async {
    final current = ++revision;
    try {
      final result = await widget.service.request(path);
      if (!mounted || current != revision) return;
      setState(() {
        project = result['project'];
        shots = (project['shots'] as List).cast<Json>();
        selected.retainAll(shots.map((s) => s['id'] as String));
        loading = false;
        error = null;
      });
    } catch (e) {
      if (mounted && current == revision) {
        setState(() {
          loading = false;
          error = message(e);
        });
      }
    }
  }

  Future<void> edit([Json? shot]) async {
    await open(
      context,
      Editor(
        service: widget.service,
        path: '$path/shots',
        shot: shot,
        readOnly: !editable,
      ),
    );
    if (mounted) await refresh();
  }

  Future<bool> remove([Json? shot]) async {
    final ids = selected.toList();
    if (!await confirmDelete(
          context,
          shot == null ? '${ids.length} 个镜头' : '镜头${shot["shotNumber"]}',
        ) ||
        !mounted) {
      return false;
    }
    try {
      if (shot == null) {
        await widget.service.request(
          '$path/shots',
          method: 'DELETE',
          body: {'shotIds': ids},
        );
      } else {
        await widget.service.request(
          '$path/shots/${shot["id"]}',
          method: 'DELETE',
        );
      }
      if (mounted) await refresh();
    } catch (e) {
      if (mounted) showToast(context, message(e));
    }
    // The server reindexes the remaining rows. Refresh owns the list mutation.
    return false;
  }

  Widget cell(Widget child, int flex) => Expanded(
    flex: flex,
    child: CustomPaint(
      painter: const DividerPainter(),
      child: Container(
        alignment: Alignment.center,
        padding: const EdgeInsets.all(5),
        child: child,
      ),
    ),
  );
  Widget row([Json? shot]) {
    final header = shot == null;
    final id = shot?['id'];
    return SizedBox(
      height: header ? 40 : 86,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (editable)
            SizedBox(
              width: 36,
              child: IconButton(
                padding: EdgeInsets.zero,
                iconSize: 18,
                onPressed: () => setState(() {
                  if (header) {
                    if (selected.length == shots.length) {
                      selected.clear();
                    } else {
                      selected.addAll(shots.map((s) => s['id'] as String));
                    }
                  } else if (!selected.add(id)) {
                    selected.remove(id);
                  }
                }),
                icon: Icon(
                  (header
                          ? shots.isNotEmpty && selected.length == shots.length
                          : selected.contains(id))
                      ? Icons.check_circle
                      : Icons.circle_outlined,
                ),
              ),
            ),
          cell(
            Text(
              header ? '镜号' : shot['shotNumber'],
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
            ),
            15,
          ),
          cell(
            header
                ? const Text('画面')
                : SizedBox.expand(
                    child: reference(shot['imageUrl'], fit: BoxFit.contain),
                  ),
            30,
          ),
          cell(
            Text(
              header ? '景别' : shot['shotSize'],
              maxLines: 3,
              overflow: TextOverflow.ellipsis,
            ),
            19,
          ),
          Expanded(
            flex: 36,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8),
              child: Align(
                alignment: Alignment.centerLeft,
                child: Text(
                  header ? '内容' : shot['visualContent'],
                  maxLines: 3,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget table() => ListView.builder(
    physics: const AlwaysScrollableScrollPhysics(),
    itemCount: shots.length + 1,
    itemBuilder: (_, i) {
      if (i == 0) return row();
      final s = shots[i - 1];
      final tile = Material(
        color: i.isOdd ? context.colors.surfaceSubtle : context.colors.bg,
        child: InkWell(onTap: () => edit(s), child: row(s)),
      );
      if (!editable) return tile;
      return Dismissible(
        key: ValueKey(s['id']),
        direction: DismissDirection.endToStart,
        confirmDismiss: (_) => remove(s),
        background: Container(
          color: Colors.red,
          alignment: Alignment.centerRight,
          padding: const EdgeInsets.all(18),
          child: const Icon(Icons.delete_outline, color: Colors.white),
        ),
        child: tile,
      );
    },
  );
  Widget grid() => GridView.builder(
    physics: const AlwaysScrollableScrollPhysics(),
    padding: const EdgeInsets.all(16),
    gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
      crossAxisCount: 2,
      crossAxisSpacing: 14,
      mainAxisSpacing: 18,
    ),
    itemCount: shots.length,
    itemBuilder: (_, i) {
      final s = shots[i];
      return InkWell(
        onTap: () => open(context, Viewer(shots: shots, start: i)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: ClipRRect(
                borderRadius: BorderRadius.circular(12),
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    ColoredBox(
                      color: context.colors.surfaceSubtle,
                      child: reference(s['imageUrl']),
                    ),
                    Positioned(
                      left: 8,
                      bottom: 8,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 9,
                          vertical: 3,
                        ),
                        decoration: const ShapeDecoration(
                          color: gold,
                          shape: StadiumBorder(),
                        ),
                        child: Text(
                          '镜头${s["shotNumber"]}',
                          style: const TextStyle(
                            fontSize: 12,
                            color: Colors.black,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 6),
            Text(
              s['visualContent'] == '' ? '未命名镜头' : s['visualContent'],
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
      );
    },
  );
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      title: Text(project['title']),
      actions: [
        if (editable && !loading && error == null)
          addAction(context, () => edit()),
      ],
    ),
    body: SafeArea(
      child: Column(
        children: [
          AppTabs(
            labels: const ['分镜本', '故事板'],
            index: tab,
            onChanged: (v) => setState(() => tab = v),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            child: Row(
              children: [
                AppChip(label: '画面 ${project["aspectRatio"]}'),
                const Spacer(),
                if (tab == 0 && selected.isNotEmpty && editable)
                  TextButton(
                    onPressed: () => remove(),
                    child: Text('删除 (${selected.length})'),
                  ),
                if (tab == 1)
                  AppButton(
                    label: '放映',
                    size: AppButtonSize.small,
                    onPressed: shots.isEmpty
                        ? null
                        : () => open(
                            context,
                            Viewer(shots: shots, autoplay: true),
                          ),
                  ),
              ],
            ),
          ),
          Expanded(
            child: loading
                ? const Center(child: CircularProgressIndicator())
                : error != null
                ? AppEmptyState.error(
                    title: '加载失败',
                    description: error!,
                    onRetry: refresh,
                  )
                : RefreshIndicator(
                    onRefresh: refresh,
                    child: shots.isEmpty
                        ? ListView(
                            physics: const AlwaysScrollableScrollPhysics(),
                            children: [
                              AppEmptyState(
                                title: '暂无镜头',
                                description: editable
                                    ? '点击右上角 + 添加镜头'
                                    : '此项目还没有镜头',
                              ),
                            ],
                          )
                        : tab == 0
                        ? table()
                        : grid(),
                  ),
          ),
        ],
      ),
    ),
  );
}

class DividerPainter extends CustomPainter {
  const DividerPainter();
  @override
  void paint(Canvas canvas, Size size) {
    final pen = Paint()..color = const Color(0x55a8a8ac);
    for (double y = 0; y < size.height; y += 6) {
      canvas.drawLine(Offset(size.width, y), Offset(size.width, y + 3), pen);
    }
  }

  @override
  bool shouldRepaint(DividerPainter oldDelegate) => false;
}
