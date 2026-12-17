import 'dart:convert';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:storyboard/common.dart';
import 'package:storyboard/main.dart';
import 'package:storyboard/home.dart';
import 'package:storyboard/editor.dart';
import 'package:storyboard/viewer.dart';

void main() {
  const storage = FlutterSecureStorage();
  setUp(() => FlutterSecureStorage.setMockInitialValues({}));
  test('注册后保存令牌，冷启动带 Bearer，401 清除令牌', () async {
    final client = MockClient((request) async {
      if (request.url.path == '/api/auth/register') {
        expect(request.method, 'POST');
        return http.Response('{"token":"abc","user":{"id":"a"}}', 201);
      }
      expect(request.headers['Authorization'], 'Bearer abc');
      if (request.url.path == '/api/auth/me') {
        return http.Response('{"user":{"id":"a"}}', 200);
      }
      return http.Response('', 401);
    });
    final first = Api(client, storage);
    await first.signIn(true, {});
    expect(first.user.value?['id'], 'a');
    final next = Api(client, storage);
    await next.restore();
    expect(next.user.value?['id'], 'a');
    await expectLater(next.request('/projects'), throwsA('请重新登录'));
    expect(next.user.value, isNull);
    expect(await storage.read(key: 'token'), isNull);
  });
  test('新建镜头 PATCH 失败时重试复用原 id', () async {
    final calls = <String>[];
    final service = Api(
      MockClient((request) async {
        calls.add(request.method);
        if (request.method == 'POST') {
          return http.Response('{"shots":[{"id":"one"}]}', 201);
        }
        expect(request.url.path, '/api/projects/p/shots/one');
        expect(jsonDecode(request.body)['durationSec'], 2.5);
        return http.Response('{}', calls.length == 2 ? 500 : 200);
      }),
      storage,
    );
    final draft = ShotDraft('/projects/p/shots', null);
    await expectLater(
      draft.save(service, {'durationSec': 2.5}),
      throwsA(isA<String>()),
    );
    await draft.save(service, {'durationSec': 2.5});
    expect(calls, ['POST', 'PATCH', 'PATCH']);
  });
  test('联系人去重并排除本人和未参与项目', () {
    Json project(List<String> ids) => {
      'members': [
        for (final id in ids)
          {
            'user': {'id': id},
          },
      ],
    };
    expect(
      contacts([
        project(['a', 'b']),
        project(['a', 'b']),
        project(['c']),
      ], 'a'),
      [
        {'id': 'b'},
      ],
    );
  });
  testWidgets('未登录启动，切换注册，密码隐藏', (t) async {
    await t.pumpWidget(const StoryboardApp());
    await t.pumpAndSettle();
    expect(find.text('登录'), findsOneWidget);
    await t.tap(find.text('注册新账号'));
    await t.pumpAndSettle();
    expect(find.text('昵称'), findsOneWidget);
    expect(
      t.widget<TextField>(find.byType(TextField).last).obscureText,
      isTrue,
    );
  });
  testWidgets('按镜头时长放映，结束时停止', (t) async {
    await t.pumpWidget(
      const MaterialApp(
        home: Viewer(
          autoplay: true,
          shots: [
            {'shotNumber': '1', 'visualContent': '开场', 'durationSec': 1.5},
            {'shotNumber': '2', 'visualContent': '结尾', 'durationSec': 1},
          ],
        ),
      ),
    );
    await t.pump(const Duration(seconds: 1));
    expect(find.text('1 / 2'), findsOneWidget);
    await t.pump(const Duration(milliseconds: 501));
    await t.pump();
    expect(find.text('2 / 2'), findsOneWidget);
    await t.pump(const Duration(seconds: 1));
    expect(find.byIcon(Icons.play_arrow), findsOneWidget);
  });
  testWidgets('窄屏项目列表进入分镜本，多选、故事板和编辑保存刷新', (t) async {
    t.view.physicalSize = const Size(360, 740);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final shot = <String, dynamic>{
      'id': 's',
      'shotNumber': '1',
      'visualContent': '开场',
      'durationSec': 3,
      'shotSize': '中景',
      'cameraMove': '固定',
    };
    final project = {
      'id': 'p',
      'title': '试拍',
      'role': 'OWNER',
      'aspectRatio': '9:16',
      'shotCount': 1,
      'updatedAt': '2026-10-01T10:00:00Z',
      'shots': [shot],
    };
    final service = Api(
      MockClient((r) async {
        if (r.method == 'PATCH') {
          expect(r.url.path, '/api/projects/p/shots/s');
          shot.addAll(jsonDecode(r.body) as Json);
        }
        return http.Response.bytes(
          utf8.encode(
            jsonEncode(
              r.url.path == '/api/projects'
                  ? {
                      'projects': [project],
                    }
                  : {'project': project},
            ),
          ),
          200,
        );
      }),
      storage,
    );
    await t.pumpWidget(
      MaterialApp(
        theme: AppTheme.build(Brightness.light),
        home: Home(service: service, user: const {'id': 'a'}),
      ),
    );
    await t.pumpAndSettle();
    await t.tap(find.text('试拍'));
    await t.pumpAndSettle();
    await t.tap(find.byIcon(Icons.circle_outlined).last);
    await t.pumpAndSettle();
    expect(find.text('删除 (1)'), findsOneWidget);
    await t.tap(find.text('故事板'));
    await t.pumpAndSettle();
    expect(find.text('镜头1'), findsOneWidget);
    await t.tap(find.text('分镜本'));
    await t.pumpAndSettle();
    await t.tap(find.text('开场'));
    await t.pumpAndSettle();
    await t.enterText(find.byType(TextField).first, '远景');
    await t.testTextInput.receiveAction(TextInputAction.done);
    await t.pumpAndSettle();
    await t.tap(find.text('保存'));
    await t.pumpAndSettle();
    expect(find.text('远景'), findsOneWidget);
  });
}
