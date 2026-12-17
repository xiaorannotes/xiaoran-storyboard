# 小染分镜

Flutter iOS / Android 客户端。应用标识为 `com.xiaoran.storyboard`。使用仓库的认证改动后，登录与注册响应会同时返回 cookie 和 JWT。上线 App 前需部署这三个后端文件的变更。

## 本地检查

在 app 目录执行以下命令。

```sh
flutter pub get
flutter analyze --no-pub
flutter test --no-pub
```

## 数据和会话

- 服务地址在 `lib/api.dart`。业务数据由服务器提供。令牌通过 flutter_secure_storage 保存，参考图使用 Flutter 内存图片缓存。主题默认跟随系统，手动选择只在本次运行生效。
- 项目列表返回的 members 用于联系人去重。镜头左侧圆圈只表示多选，删除操作为永久删除。
- 新建镜头先 POST 分配 ID，再 PATCH 内容。PATCH 失败时在当前编辑页重试可复用 ID。离开页面可能留下一条空镜头。图片上传后取消编辑可能留下未引用文件。
- 模板库、回收站、邀请联系人、反馈、导出记录暂为提示入口。Agent 密钥创建后仅显示一次完整值。
- `lib/core` 的颜色及组件来自 Stellora 组件库，适配了 Flutter SDK 图标和小染分镜的配色。
