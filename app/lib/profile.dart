import 'common.dart';
import 'core/widgets/app_avatar.dart';
import 'core/widgets/app_navigation_row.dart';

Widget personRow(Json user) {
  final rgb = int.tryParse(
    user['avatarColor'].toString().replaceFirst('#', ''),
    radix: 16,
  );
  return ListTile(
    leading: AppAvatar(
      name: user['name'],
      background: rgb == null ? null : Color(0xff000000 | rgb),
    ),
    title: Text(user['name']),
    subtitle: Text(user['email']),
  );
}

class Profile extends StatelessWidget {
  const Profile({super.key, required this.user});
  final Json user;
  @override
  Widget build(BuildContext context) => ListView(
    padding: const EdgeInsets.fromLTRB(22, 10, 22, 112),
    children: [
      personRow(user),
      const SizedBox(height: 26),
      AppNavigationRow(
        icon: Icons.key,
        title: 'Agent 接入',
        onTap: () => open(context, const KeysPage()),
      ),
      for (final entry in {
        '产品反馈': Icons.chat_bubble_outline,
        '导出记录': Icons.download_outlined,
        '回收站': Icons.delete_outline,
      }.entries)
        AppNavigationRow(
          icon: entry.value,
          title: entry.key,
          onTap: () => soon(context),
        ),
      AppNavigationRow(
        icon: Icons.settings_outlined,
        title: '设置',
        onTap: () => open(context, const Settings()),
      ),
      AppNavigationRow(
        icon: Icons.info_outline,
        title: '关于',
        onTap: () => showAboutDialog(
          context: context,
          applicationName: '小染分镜',
          applicationVersion: '1.0.0',
          children: [const Text(origin)],
        ),
      ),
    ],
  );
}

class Settings extends StatelessWidget {
  const Settings({super.key});
  @override
  Widget build(BuildContext context) {
    final dark = Theme.of(context).brightness == Brightness.dark;
    return Scaffold(
      appBar: AppBar(title: const Text('设置')),
      body: ValueListenableBuilder(
        valueListenable: themeMode,
        builder: (_, mode, _) => ListView(
          children: [
            SwitchListTile(
              title: const Text('跟随系统'),
              value: mode == ThemeMode.system,
              onChanged: (v) => themeMode.value = v
                  ? ThemeMode.system
                  : dark
                  ? ThemeMode.dark
                  : ThemeMode.light,
            ),
            SwitchListTile(
              title: const Text('深色模式'),
              value: dark,
              onChanged: (v) =>
                  themeMode.value = v ? ThemeMode.dark : ThemeMode.light,
            ),
            ListTile(title: const Text('退出登录'), onTap: api.logout),
          ],
        ),
      ),
    );
  }
}

class KeysPage extends StatefulWidget {
  const KeysPage({super.key});
  @override
  State<KeysPage> createState() => _KeysPageState();
}

class _KeysPageState extends State<KeysPage> {
  late Future<Json> keys = api.request('/api-keys');
  bool busy = false;
  void reload() => setState(() => keys = api.request('/api-keys'));
  Future<void> create() async {
    if (busy) return;
    final name = await prompt(context, 'API Key 名称');
    if (name == null || !mounted) return;
    busy = true;
    try {
      final result = await api.request(
        '/api-keys',
        method: 'POST',
        body: {'name': name},
      );
      if (!mounted) return;
      reload();
      await showDialog(
        context: context,
        barrierDismissible: false,
        builder: (ctx) => AlertDialog(
          title: const Text('完整密钥仅显示一次'),
          content: SelectableText(result['rawKey']),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('已保存'),
            ),
          ],
        ),
      );
    } catch (e) {
      if (mounted) showToast(context, message(e));
    } finally {
      busy = false;
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      title: const Text('Agent 接入'),
      actions: [addAction(context, create)],
    ),
    body: FutureBuilder(
      future: keys,
      builder: (_, s) {
        if (s.hasError) {
          return AppEmptyState.error(
            title: '加载失败',
            description: message(s.error!),
            onRetry: reload,
          );
        }
        if (!s.hasData) return const Center(child: CircularProgressIndicator());
        final list = s.data!['apiKeys'] as List;
        if (list.isEmpty) {
          return const AppEmptyState(
            title: '暂无 API Key',
            description: '点击右上角 + 创建密钥',
          );
        }
        return ListView(
          children: [
            for (final k in list)
              ListTile(
                title: Text(k['name']),
                subtitle: Text('${k["keyPrefix"]}…'),
                trailing: Text(k['revokedAt'] == null ? '有效' : '已撤销'),
              ),
          ],
        );
      },
    ),
  );
}
