import 'common.dart';
import 'profile.dart';
import 'detail.dart';

List<Json> contacts(List<Json> projects, String me) {
  final people = <String, Json>{};
  for (final project in projects) {
    final members = (project['members'] as List? ?? []).cast<Json>();
    if (!members.any((m) => m['user']['id'] == me)) continue;
    for (final member in members) {
      final Json person = member['user'];
      if (person['id'] != me) people[person['id']] = person;
    }
  }
  return people.values.toList();
}

class Home extends StatefulWidget {
  final Api service;
  const Home({super.key, required this.service, required this.user});
  final Json user;
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  int tab = 0, revision = 0;
  List<Json>? projects;
  String? error;
  static const labels = ['项目', '联系人', '我'];
  static const icons = [
    Icons.folder_outlined,
    Icons.people_outline,
    Icons.person_outline,
  ];
  static const active = [Icons.folder, Icons.people, Icons.person];
  @override
  void initState() {
    super.initState();
    refresh();
  }

  Future<void> refresh() async {
    final current = ++revision;
    try {
      final result = await widget.service.request('/projects');
      if (mounted && current == revision) {
        setState(() {
          projects = (result['projects'] as List).cast<Json>();
          error = null;
        });
      }
    } catch (e) {
      if (mounted && current == revision) setState(() => error = message(e));
    }
  }

  Future<void> modify([Json? p, bool delete = false]) async {
    final path = p == null ? '/projects' : '/projects/${p["id"]}';
    try {
      if (delete) {
        if (!await confirmDelete(context, '项目「${p!["title"]}」及全部镜头') ||
            !mounted) {
          return;
        }
        await widget.service.request(path, method: 'DELETE');
      } else {
        final title = await prompt(
          context,
          p == null ? '新建项目' : '重命名',
          p?['title'] ?? '',
        );
        if (title == null || !mounted) return;
        await widget.service.request(
          path,
          method: p == null ? 'POST' : 'PATCH',
          body: {'title': title},
        );
      }
      if (mounted) await refresh();
    } catch (e) {
      if (mounted) showToast(context, message(e));
    }
  }

  Future<void> view(Json p) async {
    await open(context, Detail(service: widget.service, project: p));
    if (mounted) await refresh();
  }

  Widget projectRow(Json p) {
    final date = DateTime.parse(p['updatedAt'])
        .toLocal()
        .toString()
        .substring(0, 16);
    return ListTile(
      minTileHeight: 68,
      contentPadding: const EdgeInsets.only(left: 22, right: 8),
      onTap: () => view(p),
      leading: const CustomPaint(size: Size(46, 37), painter: FolderPainter()),
      title: Text(
        p['title'],
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w500),
      ),
      subtitle: Text(
        '${p["shotCount"]} 镜  ·  $date',
        style: TextStyle(color: context.colors.ink3, fontSize: 12),
      ),
      trailing: PopupMenuButton<String>(
        icon: const Icon(Icons.more_vert),
        onSelected: (s) {
          if (s == '打开') {
            view(p);
          } else {
            modify(p, s == '删除');
          }
        },
        itemBuilder: (_) => [
          for (final action in [
            '打开',
            if (p['role'] != 'VIEWER') '重命名',
            if (p['role'] == 'OWNER') '删除',
          ])
            PopupMenuItem(value: action, child: Text(action)),
        ],
      ),
    );
  }

  Widget list() {
    if (error != null) {
      return Center(
        child: AppEmptyState.error(
          title: '加载失败',
          description: error!,
          onRetry: refresh,
        ),
      );
    }
    if (projects == null) {
      return const Center(child: CircularProgressIndicator());
    }
    final rows = tab == 0 ? projects! : contacts(projects!, widget.user['id']);
    return RefreshIndicator(
      onRefresh: refresh,
      child: ListView.builder(
        key: PageStorageKey(tab),
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.only(top: 12, bottom: 156),
        itemCount: rows.isEmpty ? 1 : rows.length,
        itemBuilder: (_, i) {
          if (rows.isEmpty) {
            return Padding(
              padding: const EdgeInsets.only(top: 80),
              child: AppEmptyState(
                title: tab == 0 ? '暂无项目' : '暂无联系人',
                description: tab == 0 ? '点击右上角 + 创建项目' : '共同参与项目的成员会显示在这里',
              ),
            );
          }
          return tab == 0 ? projectRow(rows[i]) : personRow(rows[i]);
        },
      ),
    );
  }

  Widget nav() => glass(
    context,
    SizedBox(
      height: 64,
      width: 270,
      child: Padding(
        padding: const EdgeInsets.all(5),
        child: Row(
          children: [
            for (var i = 0; i < 3; i++)
              Expanded(
                child: Semantics(
                  selected: i == tab,
                  button: true,
                  child: InkWell(
                    customBorder: const StadiumBorder(),
                    onTap: () => setState(() => tab = i),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 180),
                      decoration: ShapeDecoration(
                        shape: const StadiumBorder(),
                        color: tab != i
                            ? Colors.transparent
                            : context.isPaperLight
                            ? const Color(0xfff0f0f2)
                            : context.colors.surfaceTile,
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(
                            i == tab ? active[i] : icons[i],
                            color: i == tab ? gold : context.colors.ink,
                            size: 24,
                          ),
                          Text(labels[i], style: const TextStyle(fontSize: 11)),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    ),
  );
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      centerTitle: false,
      titleSpacing: 22,
      title: Text(labels[tab]),
      actions: [
        if (tab == 0) addAction(context, () => modify()),
        if (tab == 1)
          addAction(context, () => soon(context), icon: Icons.person_add_alt),
      ],
    ),
    body: SafeArea(
      child: Stack(
        fit: StackFit.expand,
        children: [
          tab == 2 ? Profile(user: widget.user) : list(),
          Positioned(
            bottom: 12,
            left: 0,
            right: 0,
            child: Column(
              children: [
                if (tab == 0) ...[
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      for (final s in ['模板库', '回收站'])
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 5),
                          child: AppChip(
                            label: s,
                            onSelected: (_) => soon(context),
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 10),
                ],
                nav(),
              ],
            ),
          ),
        ],
      ),
    ),
  );
}

class FolderPainter extends CustomPainter {
  const FolderPainter();
  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 46, size.height / 37);
    final paint = Paint();
    void layer(Rect rect, Color color) => canvas.drawRRect(
      RRect.fromRectAndRadius(rect, const Radius.circular(5)),
      paint..color = color,
    );
    layer(const Rect.fromLTRB(2, 2, 44, 28), const Color(0xffdf992e));
    layer(const Rect.fromLTRB(3, 5, 43, 29), const Color(0xfffff8df));
    final face = Path()
      ..moveTo(0, 7)
      ..quadraticBezierTo(0, 0, 7, 0)
      ..lineTo(15, 0)
      ..cubicTo(20, 0, 21, 9, 27, 9)
      ..lineTo(39, 9)
      ..quadraticBezierTo(46, 9, 46, 16)
      ..lineTo(46, 30)
      ..quadraticBezierTo(46, 37, 39, 37)
      ..lineTo(7, 37)
      ..quadraticBezierTo(0, 37, 0, 30)
      ..close();
    canvas.drawPath(
      face,
      paint
        ..shader = const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xffffdf7e), Color(0xffffc46b)],
        ).createShader(const Rect.fromLTWH(0, 0, 46, 37)),
    );
  }

  @override
  bool shouldRepaint(FolderPainter oldDelegate) => false;
}
