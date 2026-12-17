"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  Users,
  Upload,
  Printer,
  FileSpreadsheet,
  FileJson,
  Crown,
} from "lucide-react";
import { Avatar, Button, Dropdown, Spinner } from "@heroui/react";
import {
  ASPECT_RATIO_OPTIONS,
  type ProjectDetailDTO,
  type ShotDTO,
  type UserDTO,
} from "@/lib/types";
import { ShotTableView } from "./ShotTableView";
import { StoryboardGridView } from "./StoryboardGridView";
import { ScriptAnalysisView } from "./ScriptAnalysisView";
import { MembersModal } from "./MembersModal";

interface ProjectWorkspaceProps {
  projectId: string;
  currentUser: UserDTO;
}

const WORKSPACE_STEPS = [
  { id: "table", label: "分镜制作" },
  { id: "board", label: "故事板" },
  { id: "script", label: "二创脚本" },
] as const;

export function ProjectWorkspace({
  projectId,
  currentUser,
}: ProjectWorkspaceProps) {
  const [project, setProject] = useState<ProjectDetailDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"table" | "board" | "script">("table");
  const [showMembers, setShowMembers] = useState(false);

  useEffect(() => {
    loadProject();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  async function loadProject() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/projects/${projectId}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "加载项目失败");
        return;
      }
      setProject(data.project);
    } catch {
      setError("网络请求失败");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateProject(patch: Partial<ProjectDetailDTO>) {
    if (!project) return;
    setProject({ ...project, ...patch });
    await fetch(`/api/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
  }

  function handleShotsChange(newShots: ShotDTO[]) {
    if (!project) return;
    const totalDurationSec =
      Math.round(newShots.reduce((sum, s) => sum + (s.durationSec || 0), 0) * 10) /
      10;
    setProject({
      ...project,
      shots: newShots,
      shotCount: newShots.length,
      totalDurationSec,
    });
  }

  async function handleQuickAddShot(count = 1) {
    if (!project) return;
    const res = await fetch(`/api/projects/${project.id}/shots`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count }),
    });
    const data = await res.json();
    if (res.ok && data.shots) {
      handleShotsChange([...project.shots, ...data.shots]);
    }
  }

  function exportJson() {
    if (!project) return;
    const blob = new Blob([JSON.stringify(project, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.title}-storyboard.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportCsv() {
    if (!project) return;
    const headers = [
      "镜号",
      "原片时间轴",
      "景别",
      "运镜",
      "时长(秒)",
      "内容",
      "声音",
      "备注",
      "原片拆解",
      "二创要点",
      "Muse提示词",
      "参考图URL",
    ];
    const escape = (v: unknown) =>
      `"${String(v ?? "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
    const rows = project.shots.map((s) =>
      [
        s.shotNumber,
        s.sourceTimecode,
        s.shotSize,
        s.cameraMove,
        s.durationSec,
        s.visualContent,
        s.audioContent,
        s.notes,
        s.sourceAnalysis,
        s.recreationNote,
        s.musePrompt,
        s.imageUrl,
      ]
        .map(escape)
        .join(",")
    );
    const csv = "\uFEFF" + [headers.map(escape).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.title}-storyboard.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportPrintPdf() {
    setTimeout(() => window.print(), 100);
  }

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 text-sm text-zinc-400">
        <Spinner size="md" />
        正在加载分镜工作台...
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8">
        <p className="text-sm text-red-600">{error || "项目不存在"}</p>
        <Link href="/projects">
          <Button variant="secondary">返回我的项目</Button>
        </Link>
      </div>
    );
  }

  const canEdit = project.role === "OWNER" || project.role === "EDITOR";
  const isOwner =
    project.ownerId === currentUser.id ||
    currentUser.systemRole === "SUPER_ADMIN";

  return (
    <div className="flex-1 flex flex-col relative">
      {/* MediaStory Exact Single Clean Top Header */}
      <header className="no-print bg-white border-b border-zinc-100 sticky top-0 z-30 h-14">
        <div className="max-w-[1600px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Back + Editable Project Name */}
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/projects"
              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition"
              title="返回我的项目"
            >
              <ChevronLeft className="w-5 h-5" />
            </Link>

            <input
              type="text"
              disabled={!canEdit}
              defaultValue={project.title}
              onBlur={(e) => {
                const val = e.target.value.trim();
                if (val && val !== project.title) {
                  handleUpdateProject({ title: val });
                }
              }}
              className="font-semibold text-[15px] text-zinc-900 bg-transparent border border-transparent hover:border-zinc-200 focus:border-[#FFD21E] focus:bg-white rounded-lg px-2 py-1 focus:outline-none w-44 sm:w-64 truncate transition"
            />

            <select
              disabled={!canEdit}
              value={project.aspectRatio}
              onChange={(e) =>
                handleUpdateProject({ aspectRatio: e.target.value })
              }
              title="画面比例"
              className="hidden sm:inline-block bg-zinc-100/80 hover:bg-zinc-100 rounded-md px-2 py-0.5 text-[11px] font-medium text-zinc-500 focus:outline-none cursor-pointer"
            >
              {ASPECT_RATIO_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value}
                </option>
              ))}
            </select>
          </div>

          {/* Center: MediaStory Signature Chevron Workflow Tabs */}
          <nav className="flex items-center h-full">
            {WORKSPACE_STEPS.map((step) => {
              const active = activeTab === step.id;
              return (
                <button
                  key={step.id}
                  onClick={() => setActiveTab(step.id)}
                  className={`relative h-full px-6 sm:px-8 text-[14px] flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "font-semibold text-zinc-900 bg-zinc-100/75"
                      : "font-medium text-zinc-400 hover:text-zinc-700"
                  }`}
                  style={{
                    clipPath:
                      "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%, 12px 50%)",
                  }}
                >
                  <span>{step.label}</span>
                  {active && (
                    <motion.span
                      layoutId="workspace-step-underline"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute bottom-2 w-5 h-1 rounded-full bg-[#FFD21E]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: User Avatar + Pill 协作 + Pill 导出 */}
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center relative mr-1">
              <Avatar size="sm" className="w-8 h-8 ring-2 ring-zinc-100">
                <Avatar.Fallback
                  className="text-white text-xs font-bold"
                  style={{ backgroundColor: currentUser.avatarColor }}
                >
                  {currentUser.name.slice(0, 1).toUpperCase()}
                </Avatar.Fallback>
              </Avatar>
              {currentUser.systemRole === "SUPER_ADMIN" && (
                <span
                  title="超级管理员"
                  className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#FFD21E] text-zinc-950 flex items-center justify-center ring-2 ring-white"
                >
                  <Crown className="w-2 h-2 stroke-[2.5]" />
                </span>
              )}
            </div>

            <button
              onClick={() => setShowMembers(true)}
              className="px-3.5 py-1.5 rounded-full bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-700 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
            >
              <Users className="w-3.5 h-3.5 text-zinc-500" />
              协作
            </button>

            <Dropdown>
              <Button
                size="sm"
                variant="outline"
                className="rounded-full border-zinc-200 bg-white text-zinc-700 font-medium text-xs px-3.5"
              >
                <Upload className="w-3.5 h-3.5 text-zinc-500" />
                导出
              </Button>
              <Dropdown.Popover placement="bottom end">
                <Dropdown.Menu
                  aria-label="导出选项"
                  onAction={(key) => {
                    if (key === "pdf") exportPrintPdf();
                    else if (key === "csv") exportCsv();
                    else if (key === "json") exportJson();
                  }}
                >
                  <Dropdown.Item id="pdf" textValue="打印 / 导出 PDF">
                    <Printer className="w-3.5 h-3.5 text-zinc-500" />
                    打印 / 导出 PDF
                  </Dropdown.Item>
                  <Dropdown.Item id="csv" textValue="导出 CSV 分镜表">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                    导出 CSV 分镜表
                  </Dropdown.Item>
                  <Dropdown.Item id="json" textValue="导出 JSON">
                    <FileJson className="w-3.5 h-3.5 text-zinc-600" />
                    导出 JSON
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>
        </div>
      </header>

      {/* Print-only header */}
      <div className="hidden print:block px-6 py-4 border-b border-zinc-300">
        <h1 className="text-xl font-bold">{project.title} · 小染分镜</h1>
        <p className="text-xs text-zinc-500 mt-1">
          画幅：{project.aspectRatio} | 共 {project.shotCount} 镜 /{" "}
          {project.totalDurationSec}s
        </p>
      </div>

      {/* Main Content with Framer Motion View Transitions */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-8 py-6 pb-20">
        <AnimatePresence mode="wait">
          {activeTab === "table" && (
            <motion.div
              key="table"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <ShotTableView
                projectId={project.id}
                shots={project.shots}
                aspectRatio={project.aspectRatio}
                canEdit={canEdit}
                onShotsChange={handleShotsChange}
              />
            </motion.div>
          )}

          {activeTab === "board" && (
            <motion.div
              key="board"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <StoryboardGridView
                shots={project.shots}
                aspectRatio={project.aspectRatio}
                canEdit={canEdit}
                onAddShot={() => handleQuickAddShot(1)}
              />
            </motion.div>
          )}

          {activeTab === "script" && (
            <motion.div
              key="script"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <ScriptAnalysisView
                project={project}
                canEdit={canEdit}
                onSave={handleUpdateProject}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* MediaStory Bottom-Left Floating Stats Bar */}
      <div className="no-print fixed bottom-4 left-6 z-20 flex items-center gap-2 pointer-events-none">
        <div className="px-3 py-1.5 rounded-lg bg-white/95 backdrop-blur border border-zinc-200/80 shadow-xs text-xs text-zinc-500 flex items-center gap-3 pointer-events-auto">
          <span>
            镜头总数{" "}
            <strong className="text-zinc-900 font-semibold">
              {project.shotCount}
            </strong>
          </span>
          <span className="w-px h-3 bg-zinc-200" />
          <span>
            总时长{" "}
            <strong className="text-zinc-900 font-semibold">
              {project.totalDurationSec}秒
            </strong>
          </span>
        </div>
      </div>

      {showMembers && (
        <MembersModal
          projectId={project.id}
          members={project.members}
          isOwner={isOwner}
          onClose={() => setShowMembers(false)}
          onChanged={(members) => setProject({ ...project, members })}
        />
      )}
    </div>
  );
}
