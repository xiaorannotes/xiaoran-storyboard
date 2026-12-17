import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const API_URL = (process.env.XIAORAN_API_URL || "http://localhost:3000").replace(
  /\/$/,
  ""
);
const API_KEY = process.env.XIAORAN_API_KEY || "";

// 语雀 Open API v2 配置（支持公共语雀或企业私有部署域名）
const YUQUE_API_BASE = (
  process.env.YUQUE_API_BASE || "https://www.yuque.com/api/v2"
).replace(/\/$/, "");
const YUQUE_TOKEN = process.env.YUQUE_TOKEN || "";
const YUQUE_DEFAULT_REPO = process.env.YUQUE_DEFAULT_REPO || "";

async function callXiaoranApi(path: string, init?: RequestInit) {
  if (!API_KEY) {
    throw new Error(
      "缺少 XIAORAN_API_KEY 环境变量，请先在「小染分镜」的 Agent 接入中心生成 API Key。"
    );
  }
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

async function callYuqueApi(path: string, init?: RequestInit) {
  if (!YUQUE_TOKEN) {
    throw new Error(
      "缺少 YUQUE_TOKEN 环境变量，请先在语雀「账户设置 -> Token」生成个人/团队 Token 并配置到 MCP 环境变量中。"
    );
  }
  const res = await fetch(`${YUQUE_API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-Auth-Token": YUQUE_TOKEN,
      "User-Agent": "XiaoRan-Storyboard-MCP/1.0",
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || `Yuque HTTP ${res.status}`);
  }
  return data;
}

function escapeMdCell(value: unknown): string {
  return String(value ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, "<br/>");
}

function formatStoryboardToMarkdown(project: {
  title: string;
  description?: string;
  aspectRatio?: string;
  targetModel?: string;
  sourceVideoTitle?: string;
  sourceVideoUrl?: string;
  analysisSummary?: string;
  recreationScript?: string;
  shots?: Array<{
    shotNumber: string;
    sourceTimecode?: string;
    shotSize?: string;
    cameraMove?: string;
    durationSec?: number;
    visualContent?: string;
    audioContent?: string;
    notes?: string;
    musePrompt?: string;
    imageUrl?: string;
  }>;
}): string {
  const shots = project.shots || [];
  const totalSec =
    Math.round(shots.reduce((acc, s) => acc + (s.durationSec || 0), 0) * 10) / 10;

  const lines: string[] = [
    `# ${project.title}`,
    "",
    `> 画幅：\`${project.aspectRatio || "9:16"}\` | 目标模型：\`${project.targetModel || "muse"}\` | 共 **${shots.length}** 镜 · 总时长 **${totalSec}s**`,
  ];

  if (project.description) {
    lines.push("", project.description);
  }
  if (project.sourceVideoTitle || project.sourceVideoUrl) {
    lines.push(
      "",
      `- **参考原片**：${project.sourceVideoTitle || "未命名"} ${
        project.sourceVideoUrl ? `(${project.sourceVideoUrl})` : ""
      }`
    );
  }

  if (project.analysisSummary) {
    lines.push("", "## 一、原片拆解分析", "", project.analysisSummary);
  }

  if (project.recreationScript) {
    lines.push("", "## 二、二创总脚本", "", project.recreationScript);
  }

  lines.push(
    "",
    "## 三、分镜表",
    "",
    "| 镜号 | 景别 / 运镜 | 时长 | 画面内容 | 声音 / 台词 | 备注 | Muse 提示词 |",
    "| :--- | :--- | :--- | :--- | :--- | :--- | :--- |"
  );

  for (const s of shots) {
    const sizeMove = [s.shotSize, s.cameraMove].filter(Boolean).join(" / ");
    lines.push(
      `| ${escapeMdCell(s.shotNumber)} | ${escapeMdCell(sizeMove)} | ${s.durationSec ?? 0}s | ${escapeMdCell(s.visualContent)} | ${escapeMdCell(s.audioContent)} | ${escapeMdCell(s.notes)} | ${escapeMdCell(s.musePrompt)} |`
    );
  }

  return lines.join("\n");
}

const shotInputShape = z.object({
  shotNumber: z.string().optional().describe("镜号，例如 1、2、3"),
  imageUrl: z.string().optional().describe("参考图 URL"),
  imageBase64: z.string().optional().describe("参考图 Base64 或 DataURL"),
  imageType: z
    .enum(["FRAME", "CHARACTER", "STYLE", "GENERATED"])
    .optional()
    .describe("参考图类型：原片抽帧/角色参考/风格参考/AI生成图"),
  shotSize: z.string().optional().describe("景别：特写/近景/中景/全景/远景等"),
  cameraMove: z.string().optional().describe("运镜：固定/推进/拉远/平移/跟随/环绕等"),
  durationSec: z.number().optional().describe("时长（秒）"),
  visualContent: z.string().optional().describe("二创后的画面内容描述"),
  audioContent: z.string().optional().describe("声音、台词、旁白或 BGM"),
  notes: z.string().optional().describe("拍摄或生成备注"),
  sourceTimecode: z.string().optional().describe("原片时间轴，例如 00:00-00:02.5"),
  sourceAnalysis: z.string().optional().describe("原片镜头拆解分析"),
  recreationNote: z.string().optional().describe("二创改编要点"),
  musePrompt: z.string().optional().describe("Muse 视频/图像生成提示词"),
});

const server = new McpServer({
  name: "xiaoran-storyboard",
  version: "1.1.0",
});

/* ==================== 小染分镜 MCP 工具 ==================== */

server.tool(
  "list_projects",
  "列出当前用户在「小染分镜」中可访问的分镜项目",
  {},
  async () => {
    const data = await callXiaoranApi("/api/agent/projects");
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    };
  }
);

server.tool(
  "get_project",
  "获取「小染分镜」中某个项目的完整拆解报告、二创脚本和全部分镜",
  {
    projectId: z.string().describe("项目 ID"),
  },
  async ({ projectId }) => {
    const data = await callXiaoranApi(`/api/agent/projects/${projectId}`);
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    };
  }
);

server.tool(
  "push_storyboard_package",
  "将视频拆解分析、二创脚本和参考分镜（含 Muse 提示词和参考图）一键推送写入「小染分镜」",
  {
    projectId: z.string().optional().describe("可选，填入则更新已有项目；留空则新建项目"),
    mode: z.enum(["replace", "append"]).optional().describe("更新已有项目时覆盖或追加镜头"),
    title: z.string().describe("项目名称"),
    description: z.string().optional().describe("项目简介"),
    aspectRatio: z.string().optional().describe("画幅比例，如 9:16、16:9、2.35:1"),
    targetModel: z.string().optional().describe("目标生成模型，默认 muse"),
    sourceVideoUrl: z.string().optional().describe("原参考视频链接"),
    sourceVideoTitle: z.string().optional().describe("原参考视频标题"),
    analysisSummary: z.string().optional().describe("原视频拆解分析报告（支持 Markdown）"),
    recreationScript: z.string().optional().describe("二创总脚本（支持 Markdown）"),
    shots: z.array(shotInputShape).describe("逐镜参考分镜列表"),
  },
  async (args) => {
    const data = await callXiaoranApi("/api/agent/projects/import", {
      method: "POST",
      body: JSON.stringify(args),
    });
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    };
  }
);

server.tool(
  "append_shots",
  "向「小染分镜」中已有项目追加一个或多个参考分镜",
  {
    projectId: z.string().describe("目标项目 ID"),
    shots: z.array(shotInputShape).min(1).describe("要追加的分镜列表"),
  },
  async ({ projectId, shots }) => {
    const data = await callXiaoranApi(`/api/agent/projects/${projectId}/shots`, {
      method: "POST",
      body: JSON.stringify({ shots }),
    });
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    };
  }
);

/* ==================== 语雀文档 MCP 工具 ==================== */

server.tool(
  "yuque_list_repos",
  "列出当前语雀账号（或指定团队 login）下的知识库列表",
  {
    login: z
      .string()
      .optional()
      .describe("可选，语雀用户或团队 login；留空则自动查询当前 Token 所属用户的知识库"),
  },
  async ({ login }) => {
    let targetLogin = login;
    if (!targetLogin) {
      const me = await callYuqueApi("/user");
      targetLogin = me?.data?.login;
      if (!targetLogin) {
        throw new Error("无法获取当前语雀用户 login");
      }
    }
    const data = await callYuqueApi(`/users/${encodeURIComponent(targetLogin)}/repos`);
    const repos = (data?.data || []).map((r: Record<string, unknown>) => ({
      id: r.id,
      namespace: r.namespace,
      name: r.name,
      slug: r.slug,
      description: r.description,
      public: r.public,
      updated_at: r.updated_at,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify({ repos }, null, 2) }],
    };
  }
);

server.tool(
  "yuque_list_docs",
  "列出指定语雀知识库下的文档列表",
  {
    repoNamespace: z
      .string()
      .optional()
      .describe("知识库路径（如 group/book）或数字 book_id；留空则使用环境变量 YUQUE_DEFAULT_REPO"),
  },
  async ({ repoNamespace }) => {
    const repo = repoNamespace || YUQUE_DEFAULT_REPO;
    if (!repo) {
      throw new Error("请传入 repoNamespace（或配置 YUQUE_DEFAULT_REPO 环境变量）");
    }
    const data = await callYuqueApi(`/repos/${repo}/docs`);
    const docs = (data?.data || []).map((d: Record<string, unknown>) => ({
      id: d.id,
      slug: d.slug,
      title: d.title,
      format: d.format,
      word_count: d.word_count,
      updated_at: d.updated_at,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify({ repo, docs }, null, 2) }],
    };
  }
);

server.tool(
  "yuque_get_doc",
  "读取指定语雀文档的 Markdown 正文与元信息（适合读取脚本文档或创作 Brief）",
  {
    repoNamespace: z
      .string()
      .optional()
      .describe("知识库路径（如 group/book）或 book_id；留空使用 YUQUE_DEFAULT_REPO"),
    docIdOrSlug: z.string().describe("文档 ID 或 slug"),
  },
  async ({ repoNamespace, docIdOrSlug }) => {
    const repo = repoNamespace || YUQUE_DEFAULT_REPO;
    if (!repo) {
      throw new Error("请传入 repoNamespace（或配置 YUQUE_DEFAULT_REPO 环境变量）");
    }
    const data = await callYuqueApi(
      `/repos/${repo}/docs/${encodeURIComponent(docIdOrSlug)}`
    );
    const d = data?.data || {};
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              id: d.id,
              slug: d.slug,
              title: d.title,
              format: d.format,
              updated_at: d.updated_at,
              body: d.body,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

server.tool(
  "yuque_create_or_update_doc",
  "在指定语雀知识库中创建或更新一篇 Markdown 文档",
  {
    repoNamespace: z
      .string()
      .optional()
      .describe("知识库路径（如 group/book）或 book_id；留空使用 YUQUE_DEFAULT_REPO"),
    docIdOrSlug: z
      .string()
      .optional()
      .describe("可选，传入则更新该已有文档；留空则新建文档"),
    title: z.string().describe("文档标题"),
    body: z.string().describe("Markdown 正文内容"),
    slug: z.string().optional().describe("自定义文档路径 slug（新建时可选）"),
    publicLevel: z
      .number()
      .int()
      .min(0)
      .max(2)
      .optional()
      .default(0)
      .describe("公开性：0 私密，1 公开，2 企业内公开"),
  },
  async ({ repoNamespace, docIdOrSlug, title, body, slug, publicLevel }) => {
    const repo = repoNamespace || YUQUE_DEFAULT_REPO;
    if (!repo) {
      throw new Error("请传入 repoNamespace（或配置 YUQUE_DEFAULT_REPO 环境变量）");
    }

    const endpoint = docIdOrSlug
      ? `/repos/${repo}/docs/${encodeURIComponent(docIdOrSlug)}`
      : `/repos/${repo}/docs`;

    const data = await callYuqueApi(endpoint, {
      method: docIdOrSlug ? "PUT" : "POST",
      body: JSON.stringify({
        title,
        ...(slug ? { slug } : {}),
        format: "markdown",
        body,
        public: publicLevel,
      }),
    });

    const d = data?.data || {};
    const webBase = YUQUE_API_BASE.replace(/\/api\/v2$/, "");
    const docUrl = d.slug ? `${webBase}/${repo}/${d.slug}` : undefined;

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              ok: true,
              action: docIdOrSlug ? "updated" : "created",
              id: d.id,
              slug: d.slug,
              title: d.title,
              docUrl,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

server.tool(
  "sync_storyboard_to_yuque",
  "一键将「小染分镜」中的项目（拆解分析 + 二创脚本 + 完整分镜表）格式化为 Markdown 并同步发布到语雀知识库文档",
  {
    projectId: z.string().describe("小染分镜项目 ID"),
    repoNamespace: z
      .string()
      .optional()
      .describe("目标语雀知识库路径（如 group/book）或 book_id；留空使用 YUQUE_DEFAULT_REPO"),
    docIdOrSlug: z
      .string()
      .optional()
      .describe("可选，填入则覆盖更新该语雀文档；留空则新建文档"),
    publicLevel: z
      .number()
      .int()
      .min(0)
      .max(2)
      .optional()
      .default(0)
      .describe("公开性：0 私密，1 公开，2 企业内公开"),
  },
  async ({ projectId, repoNamespace, docIdOrSlug, publicLevel }) => {
    const repo = repoNamespace || YUQUE_DEFAULT_REPO;
    if (!repo) {
      throw new Error("请传入 repoNamespace（或配置 YUQUE_DEFAULT_REPO 环境变量）");
    }

    const projectResp = await callXiaoranApi(`/api/agent/projects/${projectId}`);
    const project = projectResp?.project;
    if (!project) {
      throw new Error("未找到对应的小染分镜项目");
    }

    const markdown = formatStoryboardToMarkdown(project);
    const endpoint = docIdOrSlug
      ? `/repos/${repo}/docs/${encodeURIComponent(docIdOrSlug)}`
      : `/repos/${repo}/docs`;

    const yuqueResp = await callYuqueApi(endpoint, {
      method: docIdOrSlug ? "PUT" : "POST",
      body: JSON.stringify({
        title: `${project.title} - 分镜脚本`,
        format: "markdown",
        body: markdown,
        public: publicLevel,
      }),
    });

    const d = yuqueResp?.data || {};
    const webBase = YUQUE_API_BASE.replace(/\/api\/v2$/, "");
    const docUrl = d.slug ? `${webBase}/${repo}/${d.slug}` : undefined;

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              ok: true,
              projectId,
              yuqueDocId: d.id,
              yuqueSlug: d.slug,
              docUrl,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("MCP server error:", err);
  process.exit(1);
});
