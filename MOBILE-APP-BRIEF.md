# 小染分镜手机 App 开发简报（给 Codex）

## 目标
在现有仓库 xiaorannotes/xiaoran-storyboard 内新增 Flutter 双端（iOS+Android）App，
放在仓库根目录 `app/` 下。网页版已部署在 https://storyboard.onoe.cn ，
App 与网页版共用同一套后端 API 和同一个数据库，数据天然同步：
App 里改的项目/镜头，网页刷新就能看到，反之亦然。不要做本地数据库当数据源，
本地只缓存登录令牌和必要的图片缓存。

## 后端改动（只动认证，不动网页 UI 和业务逻辑）
- `src/app/api/auth/login/route.ts`：登录成功时除现有 cookie 外，
  在 JSON 响应里同时返回 `token`（复用现有 JWT 签发逻辑，见 src/lib/auth.ts）。
- `src/lib/auth.ts` 的 `getCurrentUser()`：优先读 `Authorization: Bearer <token>`，
  没有再读 cookie。网页版行为保持不变。
- register 接口同样返回 token（App 注册后直接登录）。
- 改完跑 `npm run build` 或至少 `npx tsc --noEmit` 验证不破坏现有代码
  （本机无 npx 时用 ./node_modules/.bin/tsc）。

## 现有 API（App 直接用，全部走 Bearer token）
- POST /api/auth/login、POST /api/auth/register、GET /api/auth/me
- GET /api/projects（我的项目+协作项目）、POST /api/projects（新建）
- GET /api/projects/[id]（项目详情含 shots）、PATCH、DELETE
- POST /api/projects/[id]/shots（新建镜头）、PUT（批量排序/更新）、
  PATCH /api/projects/[id]/shots/[shotId]（改单个镜头）、DELETE 同路径
- POST /api/upload（上传参考图）
- GET/POST /api/projects/[id]/members（协作成员）
先读每个 route.ts 确认请求/响应字段再写客户端，不要猜。
数据模型见 prisma/schema.prisma：User / Project / ProjectMember / Shot。
注意 Shot 没有"已拍完"字段，分镜本左侧圆圈是多选选择态，不要自加 schema 字段。

## App 功能范围（第一版）
1. 登录/注册页，令牌持久化，冷启动自动登录，401 回登录页。
2. 底部悬浮胶囊导航三 tab：项目 / 联系人 / 我。
3. 项目页：列表（小黄文件夹图标+项目名+镜数/更新时间+⋮菜单），
   右上悬浮圆形 + 新建项目，下拉刷新，点进项目详情。
   底部「模板库」「回收站」胶囊入口先占位（点按 toast 提示即将推出）。
4. 项目详情：顶部分镜本/故事板切换。
   - 分镜本：表格（镜号/画面/景别/内容），虚线分栏，交替行底色，
     画面比例胶囊（读 project.aspectRatio），点镜头进编辑页，
     右上悬浮 + 新建镜头，左滑删除。
   - 故事板：双列参考图网格+名称+黄色「镜头N」标签，
     点图全屏查看（可左右滑），「放映」胶囊全屏按时长自动播放。
5. 镜头编辑页：参考图（相册/拍照上传走 /api/upload）、景别、运镜、
   时长、画面内容、声音、备注，保存走 PATCH/POST，保存后列表即时刷新。
6. 联系人页：先做协作邀请入口占位+已协作成员聚合列表（能从项目 members 拼就拼，
   拼不出就空状态，不要编造接口）。
7. 我页：头像（avatarColor+首字）、昵称、邮箱，行式菜单：
   Agent 接入（展示/创建 API Key，走 /api/api-keys）、产品反馈、
   导出记录、回收站、设置（深色模式开关、退出登录）、关于。
8. 深色模式跟随系统+手动切换（Stellora 主题已有 dark 配色）。

## 设计规格（照闪电分镜实机 + Stellora 组件库，已定稿不要自由发挥）
- 纯白底、大留白、无卡片堆叠；墨黑字 #1A1A1C，次级灰 #A8A8AC。
- 悬浮胶囊底栏：白玻璃胶囊居中悬浮，选中项灰底 #F0F0F2 + 黄色填充图标，
  未选中黑色描边图标；三 tab 项目/联系人/我。
- 右上悬浮圆形玻璃按钮（+、添加联系人），细边框+轻阴影。
- 文件夹图标自绘（CustomPainter）：深金后层内缩只露上沿、奶白纸张夹层、
  前层左侧标签高+斜肩落到右侧低边、前层浅黄 #FFDF7E 到蜜桃 #FFC46B 渐变、大圆角。
- 明黄 #FFC91A 只作点缀（标签、选中图标、品牌元素），主按钮黑胶囊白字。
- 尺寸克制：标题 22、项目名 16、行高约 68、文件夹 46x37、底栏高 64。
  不要把元素画大。
- Stellora 现成资产在 ~/workspace/stellora（主题 app/lib/core/theme/，
  组件 app/lib/core/widgets/，组件库分支 worktree 在 ~/workspace/stellora-uilib）。
  复制需要的主题与组件（AppButton/AppChip/AppTabs/AppTextField/AppToast/
  AppEmptyState/AppAvatar/AppNavigationRow 等）进 app/lib/core/ 并改包名引用，
  不要整仓搬，不要引入 HeroUI 或其他第三方 UI 库。
  依赖只加必要的：http、shared_preferences（或 flutter_secure_storage）、
  image_picker、cached_network_image。状态管理用原生 setState/ValueNotifier，
  不要上 Riverpod（第一版保持简单）。

## 工程要求
- 包名 com.xiaoran.storyboard，应用名「小染分镜」。
- API 基址常量 https://storyboard.onoe.cn，集中一处配置。
- flutter analyze 零 error；写至少几个 widget/unit 测试并跑通
  （flutter 在 ~/workspace/tools/flutter/bin/flutter，
  先 export PATH=$HOME/workspace/tools/flutter/bin:$PATH）。
- 本机不能打包 iOS/Android，不要尝试；analyze+test 过即可。
- 在当前分支 feat-mobile-app 上提交，提交信息写清范围；
  不要 push（由阮小小验收后推），不要改 main。
- 完成后回报：改了哪些文件、analyze/test 结果、提交哈希、
  哪些功能是占位、有什么风险或没验到的地方。不要报未验证的结论。
