# 小染分镜 (XiaoRan Storyboard)

参考「闪电分镜 (MediaStory)」打造的极简高颜值分镜协作工作台，内置 **外部 Agent（Muse）推送 API + MCP Server + 语雀文档 MCP 联动**，支持多人在线协作与超级管理员权限管理。

---

## 核心特性

- **闪电分镜同款极简 UI + 流畅动效**
  - 左侧窄图标导航栏（项目 / 联系人 / Agent / 我的账号），明黄 3D 文件夹项目卡片。
  - **分镜制作**：顶部箭头步骤条、虚线分隔纯白分镜表、拖拽排镜、`+ 新建 (1/+5/+10)`、参考图上传/放大、列设置自由开关（含 `Muse 提示词 / 原片拆解 / 二创要点`）、底部悬浮镜头与时长统计条。
  - **故事板 + 放映模式**：自适应 `9:16` / `16:9` / `2.35:1` / `1:1` 预览墙，支持全屏自动按镜时长播放的「放映模式」。
  - **导出与打印**：支持 PDF 打印排版、CSV 分镜表、JSON（方便二次喂给 Muse 批量生视频）。
- **外部 Agent 接入（REST API + MCP Server + 语雀联动）**
  - **一键整包推送**：`POST /api/agent/projects/import`（支持 Base64 / URL 参考图自动保存）。
  - **小染分镜 MCP 工具**：`push_storyboard_package`、`append_shots`、`list_projects`、`get_project`。
  - **语雀文档 MCP 工具**：`yuque_list_repos`、`yuque_list_docs`、`yuque_get_doc`、`yuque_create_or_update_doc`、`sync_storyboard_to_yuque`。
- **多人协作与超级管理员**
  - 支持账号注册/登录、项目成员邀请与 `OWNER / EDITOR / VIEWER` 权限。
  - 支持 `SUPER_ADMIN` 超级管理员（查看管理全部项目与联系人角色）。

---

## 一、本地快速启动（SQLite 零配置）

### 环境要求
- **Node.js 20+**（推荐 LTS）

### 启动步骤

```bash
# 1. 克隆仓库并安装依赖
git clone <你的GitHub仓库地址>
cd xiaoran-storyboard
npm install

# 2. 复制环境变量文件
cp .env.example .env

# 3. 初始化数据库并生成 Prisma Client
npx prisma generate
npx prisma db push

# 4. 启动开发服务
npm run dev
```

访问 `http://localhost:3000` 即可使用。

> **超级管理员说明**：
> - 在 `.env` 中设置 `SUPER_ADMIN_EMAIL="你的邮箱"`，用该邮箱注册时会自动成为 **超级管理员 (`SUPER_ADMIN`)**；
> - 如果未设置 `SUPER_ADMIN_EMAIL`，系统会自动把**第一个注册的账号**设为超级管理员。

---

## 二、多人在线生产部署（独立 PostgreSQL 数据库）

推荐使用 **Linux 云服务器（Ubuntu/Debian）+ Docker PostgreSQL + Node.js + PM2 + Nginx** 部署：

### 1. 启动独立 PostgreSQL 数据库

```bash
docker compose up -d
```

默认会在 `5432` 端口启动 PostgreSQL 16（数据库 `xiaoran_storyboard`，用户名 `xiaoran`，密码 `xiaoran_secret` — 生产环境请务必修改 `docker-compose.yml` 中的默认密码）。

### 2. 切换 Prisma 为 PostgreSQL

打开 `prisma/schema.prisma`，将 `datasource db` 的 `provider` 改为 `"postgresql"`：

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### 3. 配置生产环境变量 `.env`

```env
DATABASE_URL="postgresql://xiaoran:你的强密码@127.0.0.1:5432/xiaoran_storyboard?schema=public"
JWT_SECRET="替换为32位以上随机强密钥"
NEXT_PUBLIC_APP_URL="https://你的域名.com"
SUPER_ADMIN_EMAIL="xiaorannotes@gamil.com"
```

### 4. 同步表结构并构建启动

```bash
npm install
npx prisma generate
npx prisma db push
npm run build

# 使用 PM2 后台守护运行（推荐）
npm install -g pm2
pm2 start npm --name "xiaoran-storyboard" -- run start
pm2 save
```

### 5. Nginx 反向代理参考（HTTPS + 大图上传）

```nginx
server {
    listen 80;
    server_name your-domain.com;
    client_max_body_size 50M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

> **图片持久化提示**：参考分镜图片默认保存在 `public/uploads/` 目录，升级代码或迁移服务器时请保留/备份该目录。

---

## 三、外部 Agent（Muse）与语雀文档 MCP 接入

1. 登录「小染分镜」→ 点击左侧菜单 **Agent** → 生成一条 API Key（`xr_sk_...`）。
2. 在你的 MCP 客户端（Claude Desktop / Cursor / OpenClaw 等）中添加配置：

```json
{
  "mcpServers": {
    "xiaoran-storyboard": {
      "command": "npx",
      "args": ["tsx", "/你的项目路径/mcp-server/index.ts"],
      "env": {
        "XIAORAN_API_URL": "https://你的域名.com",
        "XIAORAN_API_KEY": "xr_sk_你的API密钥",
        "YUQUE_TOKEN": "你的语雀Token（可选，用于语雀文档MCP）",
        "YUQUE_DEFAULT_REPO": "你的语雀团队或用户名/知识库slug（可选）"
      }
    }
  }
}
```

3. 也可使用内置脚本测试 HTTP 整包推送：

```bash
# PowerShell
$env:XIAORAN_API_KEY="xr_sk_你的密钥"
npm run demo:push
```

---

## 技术栈

- **框架**：Next.js 15 (App Router) + React 19 + TypeScript
- **UI & 动效**：HeroUI v3 (`@heroui/react`) + Tailwind CSS v4 + Framer Motion + Lucide Icons + `@dnd-kit`
- **数据库**：Prisma ORM (SQLite / PostgreSQL)
- **Agent 协议**：REST API + MCP Server (`@modelcontextprotocol/sdk`) + 语雀 Open API v2
