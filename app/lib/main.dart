import 'common.dart';
import 'home.dart';

void main() => runApp(const StoryboardApp());

class StoryboardApp extends StatefulWidget {
  const StoryboardApp({super.key});
  @override
  State<StoryboardApp> createState() => _StoryboardAppState();
}

class _StoryboardAppState extends State<StoryboardApp> {
  late Future<void> startup = api.restore();
  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
    valueListenable: themeMode,
    builder: (_, mode, _) => ValueListenableBuilder(
      valueListenable: api.user,
      builder: (_, user, _) => MaterialApp(
        key: ValueKey(user?['id']),
        title: '小染分镜',
        debugShowCheckedModeBanner: false,
        themeMode: mode,
        theme: AppTheme.build(Brightness.light),
        darkTheme: AppTheme.build(Brightness.dark),
        home: FutureBuilder(
          future: startup,
          builder: (_, snapshot) {
            if (snapshot.connectionState != ConnectionState.done) {
              return const Scaffold(
                body: Center(child: CircularProgressIndicator()),
              );
            }
            if (user != null) return Home(user: user, service: api);
            if (snapshot.hasError && snapshot.error != '请重新登录') {
              return Scaffold(
                body: Center(
                  child: AppEmptyState.error(
                    title: '登录验证失败',
                    description: message(snapshot.error!),
                    onRetry: () => setState(() => startup = api.restore()),
                  ),
                ),
              );
            }
            return const Login();
          },
        ),
      ),
    ),
  );
}

class Login extends StatefulWidget {
  const Login({super.key});
  @override
  State<Login> createState() => _LoginState();
}

class _LoginState extends State<Login> {
  bool register = false, busy = false;
  final email = TextEditingController(),
      password = TextEditingController(),
      name = TextEditingController();
  @override
  void dispose() {
    email.dispose();
    password.dispose();
    name.dispose();
    super.dispose();
  }

  Future<void> submit() async {
    setState(() => busy = true);
    try {
      await api.signIn(register, {
        'email': email.text.trim(),
        'password': password.text,
        if (register) 'name': name.text.trim(),
      });
    } catch (e) {
      if (mounted) showToast(context, message(e));
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    body: SafeArea(
      child: Center(
        child: ListView(
          shrinkWrap: true,
          padding: const EdgeInsets.all(32),
          children: [
            const Icon(Icons.movie_rounded, color: gold, size: 46),
            const Text(
              '小染分镜',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 40),
            if (register) ...[
              AppTextField(label: '昵称', controller: name),
              const SizedBox(height: 16),
            ],
            AppTextField(
              label: '邮箱',
              controller: email,
              keyboardType: TextInputType.emailAddress,
            ),
            const SizedBox(height: 16),
            AppTextField(label: '密码', controller: password, obscure: true),
            const SizedBox(height: 26),
            AppButton(
              label: register ? '注册' : '登录',
              loading: busy,
              onPressed: submit,
            ),
            TextButton(
              onPressed: busy
                  ? null
                  : () => setState(() => register = !register),
              child: Text(register ? '已有账号，去登录' : '注册新账号'),
            ),
          ],
        ),
      ),
    ),
  );
}
