"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Plus, Search, Bot, Trash2 } from "lucide-react";
import {
  Button,
  Input,
  Label,
  Modal,
  Skeleton,
  TextArea,
  TextField,
} from "@heroui/react";
import {
  ASPECT_RATIO_OPTIONS,
  type ProjectSummaryDTO,
  type UserDTO,
} from "@/lib/types";

interface ProjectsClientProps {
  user: UserDTO;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${mm}-${dd} ${hh}:${min}`;
}

export function ProjectsClient({ user }: ProjectsClientProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectSummaryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "AGENT" | "MINE" | "SHARED">("ALL");

  // Create modal state
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [aspectRatio, setAspectRatio] = useState("9:16");
  const [targetModel, setTargetModel] = useState("muse");
  const [sourceVideoUrl, setSourceVideoUrl] = useState("");
  const [creating, setCreating] = useState(false);

  const isSuperAdmin = user.systemRole === "SUPER_ADMIN";

  async function loadProjects() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (filter !== "ALL") params.set("filter", filter);
      const res = await fetch(`/api/projects?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProjects(data.projects || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProjects();
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filter]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          aspectRatio,
          targetModel: targetModel.trim() || "muse",
          sourceVideoUrl: sourceVideoUrl.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.project?.id) {
        setShowCreate(false);
        router.push(`/projects/${data.project.id}`);
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(
    e: React.MouseEvent,
    projectId: string,
    projectTitle: string
  ) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm(`确认删除项目「${projectTitle}」及其全部分镜吗？此操作不可恢复。`)) {
      return;
    }
    const res = await fetch(`/api/projects/${projectId}`, { method: "DELETE" });
    if (res.ok) {
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
    }
  }

  return (
    <div className="space-y-7 max-w-[1360px]">
      {/* MediaStory-style Clean Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-zinc-900 tracking-tight">
            我的项目
          </h1>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-zinc-400 mr-1">筛选</span>
            {(
              [
                { id: "ALL", label: "全部" },
                { id: "AGENT", label: "Agent 推送" },
                { id: "MINE", label: "我创建的" },
                { id: "SHARED", label: "团队协作" },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`relative px-2.5 py-1 rounded-full whitespace-nowrap transition cursor-pointer ${
                    active
                      ? "text-zinc-900 font-semibold"
                      : "text-zinc-500 hover:text-zinc-800"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="projects-filter-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white shadow-xs border border-zinc-200/80"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative w-56 sm:w-64">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索项目名..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-zinc-200/80 text-sm text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#FFD21E] transition shadow-2xs"
            />
          </div>

          <Link
            href="/agent"
            className="px-3.5 py-2 rounded-full bg-white border border-zinc-200/80 hover:border-zinc-300 text-xs font-medium text-zinc-700 flex items-center gap-1.5 shadow-2xs transition whitespace-nowrap"
          >
            <Bot className="w-3.5 h-3.5 text-amber-500" />
            连接 Agent
          </Link>
        </div>
      </div>

      {/* MediaStory Folder Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-7">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2.5">
              <Skeleton className="h-32 w-full rounded-2xl" />
              <Skeleton className="h-4 w-24 rounded-md" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-7 gap-y-8">
          {/* 1. Create New Project Folder Tile (exact MediaStory style) */}
          <motion.button
            type="button"
            onClick={() => setShowCreate(true)}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 26 }}
            className="group text-left cursor-pointer focus:outline-none"
          >
            <div className="relative h-[126px] w-full flex flex-col justify-end">
              {/* Folder top tab */}
              <div className="w-[42%] h-4 bg-[#EAECEF] group-hover:bg-[#E2E5EA] rounded-t-xl transition-colors" />
              {/* Folder body */}
              <div className="flex-1 w-full bg-[#EFEFF1] group-hover:bg-[#E8E9EC] rounded-b-2xl rounded-tr-2xl flex items-center justify-center transition-colors border border-transparent group-hover:border-zinc-300/60">
                <Plus className="w-6 h-6 text-zinc-800 stroke-[2.2] group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div className="mt-2.5 px-0.5">
              <div className="text-[13px] font-medium text-zinc-800 group-hover:text-zinc-950">
                创建新项目
              </div>
              <div className="text-[11px] text-zinc-400 mt-0.5">
                或由 Agent 自动推送
              </div>
            </div>
          </motion.button>

          {/* 2. Iconic Yellow MediaStory Folder Project Cards */}
          {projects.map((p, idx) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: Math.min(idx * 0.04, 0.28),
                type: "spring",
                stiffness: 360,
                damping: 28,
              }}
              whileHover={{ y: -5 }}
              className="group relative"
            >
              <Link href={`/projects/${p.id}`} className="block">
                {/* Layered 3D Yellow Folder */}
                <div className="relative h-[126px] w-full flex flex-col justify-end">
                  {/* Back amber tab */}
                  <div className="w-[42%] h-4 bg-[#F5B400] rounded-t-xl" />
                  {/* Back folder body */}
                  <div className="relative flex-1 w-full bg-gradient-to-b from-[#FFBE0B] to-[#F5A600] rounded-b-2xl rounded-tr-2xl shadow-xs group-hover:shadow-md transition-shadow overflow-hidden">
                    {/* Peeking storyboard paper sheet (animated on hover!) */}
                    <div className="absolute inset-x-2.5 top-2 bottom-2 rounded-xl bg-white/95 shadow-xs overflow-hidden transition-transform duration-300 ease-out group-hover:-translate-y-1.5 flex items-center justify-center">
                      {p.coverImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.coverImageUrl}
                          alt={p.title}
                          className="w-full h-full object-cover opacity-90"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-b from-white to-amber-50/40" />
                      )}
                    </div>

                    {/* Translucent golden front folder flap */}
                    <div className="absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-b from-[#FFE27A]/70 via-[#FFD24C]/85 to-[#FFC42E]/95 backdrop-blur-[1.5px] rounded-b-2xl border-t border-white/40 flex items-end justify-between p-2.5">
                      <span className="text-[10px] font-semibold text-amber-950/80 bg-white/55 px-1.5 py-0.5 rounded-md">
                        {p.shotCount} 镜 · {p.aspectRatio}
                      </span>
                      {p.sourceType === "AGENT" && (
                        <span
                          title="Agent 自动推送"
                          className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-zinc-900 bg-white/80 px-1.5 py-0.5 rounded-md shadow-2xs"
                        >
                          <Bot className="w-2.5 h-2.5 text-amber-600" />
                          AI
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Folder Title & Meta */}
                <div className="mt-2.5 px-0.5 flex items-start justify-between gap-1">
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-zinc-900 truncate group-hover:text-amber-600 transition-colors">
                      {p.title}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      创建 {formatShortDate(p.createdAt)}
                    </div>
                  </div>

                  {(p.ownerId === user.id || isSuperAdmin) && (
                    <button
                      onClick={(e) => handleDelete(e, p.id, p.title)}
                      title="删除项目"
                      className="p-1 rounded-lg text-zinc-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* HeroUI v3 Create Project Modal */}
      <Modal isOpen={showCreate} onOpenChange={setShowCreate}>
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className="sm:max-w-lg bg-white border border-zinc-200 shadow-2xl">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>新建分镜项目</Modal.Heading>
              </Modal.Header>
              <form onSubmit={handleCreate}>
                <Modal.Body className="space-y-4">
                  <TextField
                    isRequired
                    value={title}
                    onChange={setTitle}
                    fullWidth
                  >
                    <Label>项目名称</Label>
                    <Input
                      placeholder="例如：智配精养短视频分镜"
                      variant="secondary"
                    />
                  </TextField>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                        画幅比例
                      </label>
                      <select
                        value={aspectRatio}
                        onChange={(e) => setAspectRatio(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-sm bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      >
                        {ASPECT_RATIO_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <TextField
                      value={targetModel}
                      onChange={setTargetModel}
                      fullWidth
                    >
                      <Label>目标生成模型</Label>
                      <Input placeholder="muse" variant="secondary" />
                    </TextField>
                  </div>

                  <TextField
                    value={sourceVideoUrl}
                    onChange={setSourceVideoUrl}
                    fullWidth
                  >
                    <Label>参考原视频链接（可选）</Label>
                    <Input placeholder="https://..." variant="secondary" />
                  </TextField>

                  <TextField
                    value={description}
                    onChange={setDescription}
                    fullWidth
                  >
                    <Label>项目简介（可选）</Label>
                    <TextArea
                      rows={2}
                      placeholder="记录核心二创方向或客户需求..."
                      variant="secondary"
                    />
                  </TextField>
                </Modal.Body>
                <Modal.Footer>
                  <Button
                    variant="outline"
                    onPress={() => setShowCreate(false)}
                  >
                    取消
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    isDisabled={creating}
                    className="font-semibold"
                  >
                    {creating ? "创建中..." : "立即创建"}
                  </Button>
                </Modal.Footer>
              </form>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}
