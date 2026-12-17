import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;

typedef Json = Map<String, dynamic>;
const origin = 'https://storyboard.onoe.cn';
final api = Api(http.Client(), const FlutterSecureStorage());

class Api {
  Api(this.client, this.storage);
  final http.Client client;
  final FlutterSecureStorage storage;
  final user = ValueNotifier<Json?>(null);
  String? _token;
  int _session = 0;

  Future<void> restore() async {
    _token = await storage.read(key: 'token');
    if (_token != null) {
      final data = await request('/auth/me');
      user.value = data['user'];
    }
  }

  Future<void> signIn(bool register, Json fields) async {
    final data = await request(
      register ? '/auth/register' : '/auth/login',
      method: 'POST',
      body: fields,
    );
    final token = data['token'];
    if (token is! String || token.isEmpty) throw '服务端尚未返回登录令牌';
    await storage.write(key: 'token', value: token);
    _session++;
    _token = token;
    user.value = data['user'];
  }

  Future<void> logout() async {
    _session++;
    _token = null;
    user.value = null;
    await storage.delete(key: 'token');
  }

  Future<Json> request(
    String path, {
    String method = 'GET',
    Json? body,
    String? file,
  }) async {
    final session = _session;
    final url = Uri.parse('$origin/api$path');
    final http.BaseRequest req;
    if (file != null) {
      req = http.MultipartRequest('POST', url)
        ..files.add(await http.MultipartFile.fromPath('file', file));
    } else {
      final r = http.Request(method, url);
      if (body != null) {
        r.headers['Content-Type'] = 'application/json; charset=utf-8';
        r.body = jsonEncode(body);
      }
      req = r;
    }
    if (session != _session) throw '登录状态已改变';
    if (_token != null) req.headers['Authorization'] = 'Bearer $_token';
    final res = await client
        .send(req)
        .then(http.Response.fromStream)
        .timeout(const Duration(seconds: 45));
    if (session != _session) throw '登录状态已改变';
    if (res.statusCode == 401 && _token != null) {
      await logout();
      throw '请重新登录';
    }
    final Json data = jsonDecode(utf8.decode(res.bodyBytes));
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw data['error'] ?? '请求失败';
    }
    return data;
  }
}
