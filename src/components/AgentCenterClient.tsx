"use client";

import { useEffect, useState } from "react";
import {
  Key,
  Plus,
  Copy,
  Check,
  Trash2,
  Bot,
  Terminal,
  Cpu,
  Sparkles,
} from "lucide-react";
import {
  Alert,
  Button,
  Card,
  Chip,
  Input,
  Skeleton,
  Tabs,
} from "@heroui/react";
import { MUSE_SYSTEM_PROMPT_TEMPLATE, type ApiKeyDTO } from "@/lib/types";

export function AgentCenterClient() {
  const [keys, setKeys] = useState<ApiKeyDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [newKeyName, setNewKeyName] = useState("Muse 拆片二创 Agent");
  const [creating, setCreating] = useState(false);
  const [justCreatedKey, setJustCreatedKey] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [docTab, setDocTab] = useState<"rest" | "mcp" | "prompt">("mcp");
  const [origin, setOrigin] = useState("http://localhost:3000");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
    loadKeys();
  }, []);

  async function loadKeys() {
    setLoading(true);
    try {
      const res = await fetch("/api/api-keys");
      if (res.ok) {
        const data = await res.json();
        setKeys(data.apiKeys || []);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateKey(e: React.FormEvent) {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newKeyName.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.rawKey) {
        setJustCreatedKey(data.rawKey);
        setKeys((prev) => [data.apiKey, ...prev]);
        setNewKeyName("");
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleRevoke(id: string) {
    if (!confirm("确认吊销该 API Key 吗？使用该密钥的外部 Agent 将无法继续写入。")) {
      return;
    }
    const res = await fetch(`/api/api-keys/${id}`, { method: "DELETE" });
    if (res.ok) {
      setKeys((prev) =>
        prev.map((k) =>
          k.id === id ? { ...k, revokedAt: new Date().toISOString() } : k
        )
      );
    }
  }

  function copyText(id: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  const displayKey = justCreatedKey || "xr_sk_你的API密钥";

  const curlSnippet = `curl -X POST "${origin}/api/agent/projects/import" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${displayKey}" \\
  -d '{
    "title": "极简咖啡机 15s 爆款二创",
    "description": "基于 Muse 拆解原片节奏并替换为国潮美学风格",
    "aspectRatio": "9:16",
    "targetModel": "muse",
    "sourceVideoTitle": "爆款意式咖啡机测评",
    "sourceVideoUrl": "https://example.com/ref-video",
    "analysisSummary": "### 原片拆解\\n- **前3秒钩子**：超近景萃取油脂特写+清脆水声\\n- **节奏**：平均 2.5 秒切镜，强情绪起伏",
    "recreationScript": "### 二创脚本\\n1. 开场 2s 蒸汽特写拉满氛围\\n2. 中段快速 3 镜展示一键出液",
    "shots": [
      {
        "shotNumber": "1",
        "sourceTimecode": "00:00-00:02.5",
        "shotSize": "大特写",
        "cameraMove": "推进",
        "durationSec": 2.5,
        "imageType": "FRAME",
        "imageBase64": "data:image/png;base64,...",
        "sourceAnalysis": "黄金开场钩子，高对比暖光+液体流动吸引停留",
        "recreationNote": "改为宋代极简青瓷杯承接浓缩咖啡油脂",
        "visualContent": "金棕色咖啡油脂缓缓流入青瓷杯，镜头微距缓慢推进",
        "audioContent": "环境音：高压萃取滋滋声 + 轻快爵士鼓点起拍",
        "musePrompt": "Macro close-up, golden espresso crema pouring into celadon ceramic cup, warm morning sunlight, slow push-in camera, 9:16 vertical, photorealistic, Muse Video 2 style"
      }
    ]
  }'`;

  const mcpSnippet = JSON.stringify(
    {
      mcpServers: {
        "xiaoran-storyboard": {
          command: "npx",
          args: ["tsx", "e:/小染分镜/mcp-server/index.ts"],
          env: {
            XIAORAN_API_URL: origin,
            XIAORAN_API_KEY: displayKey,
            YUQUE_TOKEN: "你的语雀Token（可选，启用语雀文档MCP时填写）",
            YUQUE_DEFAULT_REPO: "你的语雀团队或用户名/知识库slug（可选）",
          },
        },
      },
    },
    null,
    2
  );

  return (
    <div className="space-y-6">
      <div>
        <Chip size="sm" color="warning" variant="soft" className="mb-2">
          <Sparkles className="w-3.5 h-3.5 mr-1" />
          <Chip.Label>外部 Agent（Muse）无缝对接</Chip.Label>
        </Chip>
        <h1 className="text-2xl font-bold text-zinc-900">Agent 接入中心</h1>
        <p className="text-sm text-zinc-500 mt-1">
          生成 API Key 后，你的外部 Agent（聊天机器人 / Claude / Muse 自动化脚本）在拆解完视频并生成二创脚本后，可直接一键写入「小染分镜」。
        </p>
      </div>

      {/* API Keys Card */}
      <Card className="p-6 border border-zinc-200 bg-white space-y-5 shadow-none">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-zinc-900">
              Agent API 密钥管理
            </h2>
          </div>
          <span className="text-xs text-zinc-500">
            密钥拥有与你账号一致的项目创建与写入权限
          </span>
        </div>

        <form onSubmit={handleCreateKey} className="flex flex-col sm:flex-row gap-2.5">
          <Input
            value={newKeyName}
            onChange={(e) => setNewKeyName(e.target.value)}
            placeholder="输入密钥备注名称，例如：飞书 Muse 拆片机器人"
            variant="secondary"
            className="flex-1"
          />
          <Button
            type="submit"
            variant="primary"
            isDisabled={creating}
            className="font-semibold shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            生成新 API Key
          </Button>
        </form>

        {justCreatedKey && (
          <Alert status="warning">
            <Alert.Indicator />
            <Alert.Content className="w-full space-y-2">
              <Alert.Title>
                请立即复制保存！出于安全考虑，完整密钥仅展示这一次：
              </Alert.Title>
              <div className="flex items-center gap-2 flex-wrap">
                <code className="flex-1 px-3 py-2 rounded-lg bg-white border border-amber-200 text-xs font-mono text-zinc-900 break-all">
                  {justCreatedKey}
                </code>
                <Button
                  size="sm"
                  variant="secondary"
                  onPress={() => copyText("new-key", justCreatedKey)}
                  className="shrink-0"
                >
                  {copiedId === "new-key" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" /> 已复制
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> 复制密钥
                    </>
                  )}
                </Button>
              </div>
            </Alert.Content>
          </Alert>
        )}

        <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-4 space-y-2">
              <Skeleton className="h-12 rounded-lg" />
            </div>
          ) : keys.length === 0 ? (
            <div className="p-6 text-center text-sm text-zinc-400">
              尚未创建任何 API Key，请在上方生成一个用于外部 Agent 调用
            </div>
          ) : (
            keys.map((k) => (
              <div
                key={k.id}
                className="px-4 py-3 flex items-center justify-between gap-4 bg-white"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-zinc-900">
                      {k.name}
                    </span>
                    {k.revokedAt ? (
                      <Chip size="sm" color="default" variant="soft">
                        <Chip.Label>已吊销</Chip.Label>
                      </Chip>
                    ) : (
                      <Chip size="sm" color="success" variant="soft">
                        <Chip.Label>生效中</Chip.Label>
                      </Chip>
                    )}
                  </div>
                  <div className="text-xs text-zinc-500 mt-1 flex items-center gap-3 flex-wrap">
                    <code className="font-mono bg-zinc-100 px-1.5 py-0.5 rounded">
                      {k.keyPrefix}••••••••
                    </code>
                    <span>
                      最近使用：
                      {k.lastUsedAt
                        ? new Date(k.lastUsedAt).toLocaleString("zh-CN")
                        : "尚未使用"}
                    </span>
                  </div>
                </div>

                {!k.revokedAt && (
                  <Button
                    size="sm"
                    variant="danger-soft"
                    onPress={() => handleRevoke(k.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    吊销
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Integration Guides with HeroUI v3 Tabs */}
      <Card className="p-6 border border-zinc-200 bg-white space-y-5 shadow-none">
        <Tabs
          selectedKey={docTab}
          onSelectionChange={(k) =>
            setDocTab(String(k) as "rest" | "mcp" | "prompt")
          }
        >
          <Tabs.ListContainer>
            <Tabs.List aria-label="Agent 接入方式">
              <Tabs.Tab id="rest" className="whitespace-nowrap">
                <Terminal className="w-4 h-4 mr-1.5 inline" />
                REST API 整包推送
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="mcp" className="whitespace-nowrap">
                <Cpu className="w-4 h-4 mr-1.5 inline" />
                MCP Server 配置
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="prompt" className="whitespace-nowrap">
                <Bot className="w-4 h-4 mr-1.5 inline" />
                Muse 拆解 System Prompt
                <Tabs.Indicator />
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.ListContainer>

          <Tabs.Panel id="rest" className="pt-4 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 className="text-sm font-bold text-zinc-900">
                  POST {origin}/api/agent/projects/import
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  一次请求自动创建项目、保存 Base64/URL 参考图、写入原片拆解、二创脚本和全部 Muse 分镜。
                </p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onPress={() => copyText("curl", curlSnippet)}
                className="shrink-0"
              >
                {copiedId === "curl" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" /> 已复制
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> 复制示例
                  </>
                )}
              </Button>
            </div>
            <pre className="p-4 rounded-xl bg-zinc-950 text-zinc-100 text-xs font-mono overflow-x-auto leading-relaxed">
              {curlSnippet}
            </pre>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                <div className="font-semibold text-zinc-900">
                  GET /api/agent/projects
                </div>
                <div className="text-zinc-500 mt-1">查询已有项目列表与 ID</div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                <div className="font-semibold text-zinc-900">
                  POST /api/agent/projects/:id/shots
                </div>
                <div className="text-zinc-500 mt-1">向已有项目追加参考分镜</div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                <div className="font-semibold text-zinc-900">
                  POST /api/agent/upload
                </div>
                <div className="text-zinc-500 mt-1">单独上传关键帧图片并返回 URL</div>
              </div>
            </div>
          </Tabs.Panel>

          <Tabs.Panel id="mcp" className="pt-4 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 className="text-sm font-bold text-zinc-900">
                  支持 Claude Desktop / Cursor / OpenClaw 等 MCP 客户端
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                  <strong>分镜工具</strong>：<code>push_storyboard_package</code>、
                  <code>append_shots</code>、<code>list_projects</code>、
                  <code>get_project</code>
                  <br />
                  <strong>语雀文档工具</strong>：<code>yuque_list_repos</code>、
                  <code>yuque_list_docs</code>、<code>yuque_get_doc</code>、
                  <code>yuque_create_or_update_doc</code>、
                  <code>sync_storyboard_to_yuque</code>
                </p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onPress={() => copyText("mcp", mcpSnippet)}
                className="shrink-0"
              >
                {copiedId === "mcp" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" /> 已复制
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> 复制 MCP 配置
                  </>
                )}
              </Button>
            </div>
            <pre className="p-4 rounded-xl bg-zinc-950 text-zinc-100 text-xs font-mono overflow-x-auto leading-relaxed">
              {mcpSnippet}
            </pre>
          </Tabs.Panel>

          <Tabs.Panel id="prompt" className="pt-4 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 className="text-sm font-bold text-zinc-900">
                  外部 Agent 系统提示词（Muse 视频拆解 + 二创专用）
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  将下方提示词配置到你的外部 Agent，即可规范输出原片拆解、二创脚本和 Muse Prompt 并写入小染分镜。
                </p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onPress={() => copyText("prompt", MUSE_SYSTEM_PROMPT_TEMPLATE)}
                className="shrink-0"
              >
                {copiedId === "prompt" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" /> 已复制
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> 复制提示词
                  </>
                )}
              </Button>
            </div>
            <pre className="p-4 rounded-xl bg-zinc-950 text-zinc-100 text-xs font-mono whitespace-pre-wrap leading-relaxed">
              {MUSE_SYSTEM_PROMPT_TEMPLATE}
            </pre>
          </Tabs.Panel>
        </Tabs>
      </Card>
    </div>
  );
}
