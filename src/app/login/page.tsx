"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clapperboard, Sparkles, Users, Zap, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  Alert,
  Button,
  Card,
  Chip,
  Input,
  Label,
  Tabs,
  TextField,
} from "@heroui/react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { email, name, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "操作失败");
        return;
      }
      router.push("/projects");
      router.refresh();
    } catch {
      setError("网络请求失败，请检查服务是否运行");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white">
      {/* Left Brand Panel */}
      <div className="lg:w-1/2 bg-zinc-950 text-white p-10 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-yellow-400/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3">
          <BrandLogo size={42} className="shadow-lg shadow-yellow-400/15" />
          <div>
            <div className="text-xl font-bold tracking-tight">小染分镜</div>
            <div className="text-xs text-zinc-400">XiaoRan Storyboard</div>
          </div>
        </div>

        <div className="relative z-10 my-12 space-y-6 max-w-lg">
          <Chip color="warning" variant="soft" className="bg-yellow-400/15 text-yellow-300 border border-yellow-400/25">
            <Sparkles className="w-3.5 h-3.5 mr-1" />
            <Chip.Label>专为 Muse / 外部 Agent 拆片二创打造</Chip.Label>
          </Chip>

          <h1 className="text-4xl lg:text-5xl font-bold leading-tight tracking-tight">
            让视频拆解与二创分镜
            <span className="text-yellow-400"> 快如闪电</span>
          </h1>
          <p className="text-zinc-400 text-base leading-relaxed">
            把参考视频发给外部 Agent，自动完成视听拆解、二创脚本编写与 Muse 提示词生成，一键推送至「小染分镜」团队分镜库。
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <Zap className="w-5 h-5 text-yellow-400 mb-2" />
              <div className="text-sm font-semibold">Agent 一键入库</div>
              <div className="text-xs text-zinc-400 mt-1">
                REST API + MCP 双协议，参考图与 Muse Prompt 自动落库
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <Clapperboard className="w-5 h-5 text-yellow-400 mb-2" />
              <div className="text-sm font-semibold">分镜本 + 故事板</div>
              <div className="text-xs text-zinc-400 mt-1">
                拖拽排镜、自定义列、9:16 竖屏故事板墙与 PDF 导出
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <Users className="w-5 h-5 text-yellow-400 mb-2" />
              <div className="text-sm font-semibold">多人在线协作</div>
              <div className="text-xs text-zinc-400 mt-1">
                项目成员邀请、编辑/只读权限分离，随时共同审片
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-zinc-500">
          © 2026 小染分镜 · AI 视频拆解与协作分镜工作台
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:w-1/2 flex items-center justify-center p-8 lg:p-16 bg-[#F8F9FA]">
        <Card className="w-full max-w-md p-2 shadow-sm border border-zinc-200/90 bg-white">
          <Card.Header className="pb-2">
            <Card.Title className="text-2xl font-bold text-zinc-900">
              {mode === "login" ? "欢迎回到小染分镜" : "创建你的小染分镜账号"}
            </Card.Title>
            <Card.Description className="text-sm text-zinc-500">
              {mode === "login"
                ? "登录即可查看分镜项目、管理协作团队与 Agent API Key"
                : "注册后即可创建项目并生成外部 Agent 推送密钥"}
            </Card.Description>
          </Card.Header>

          <Card.Content className="space-y-5">
            <Tabs
              selectedKey={mode}
              onSelectionChange={(key) => {
                setMode(String(key) as "login" | "register");
                setError("");
              }}
              className="w-full"
            >
              <Tabs.ListContainer>
                <Tabs.List aria-label="登录或注册" className="w-full">
                  <Tabs.Tab id="login" className="flex-1">
                    账号登录
                    <Tabs.Indicator />
                  </Tabs.Tab>
                  <Tabs.Tab id="register" className="flex-1">
                    注册账号
                    <Tabs.Indicator />
                  </Tabs.Tab>
                </Tabs.List>
              </Tabs.ListContainer>
            </Tabs>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <TextField isRequired value={name} onChange={setName} fullWidth>
                  <Label>昵称</Label>
                  <Input placeholder="例如：小染导演" variant="secondary" />
                </TextField>
              )}

              <TextField
                isRequired
                type="email"
                value={email}
                onChange={setEmail}
                fullWidth
              >
                <Label>邮箱</Label>
                <Input placeholder="name@example.com" variant="secondary" />
              </TextField>

              <TextField
                isRequired
                type="password"
                value={password}
                onChange={setPassword}
                minLength={6}
                fullWidth
              >
                <Label>密码</Label>
                <Input
                  placeholder={mode === "register" ? "至少 6 位字符" : "请输入密码"}
                  variant="secondary"
                />
              </TextField>

              {error && (
                <Alert status="danger">
                  <Alert.Indicator />
                  <Alert.Content>
                    <Alert.Description>{error}</Alert.Description>
                  </Alert.Content>
                </Alert>
              )}

              <Button
                type="submit"
                variant="primary"
                fullWidth
                isDisabled={loading}
                className="font-semibold"
              >
                {loading
                  ? "处理中..."
                  : mode === "login"
                  ? "登录进入工作台"
                  : "注册并进入工作台"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
