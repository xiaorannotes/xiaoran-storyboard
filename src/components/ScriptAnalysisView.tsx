"use client";

import { useState } from "react";
import { ExternalLink, Save, Check, Sparkles, FileText, Video } from "lucide-react";
import { Button, Card, Input } from "@heroui/react";
import type { ProjectDetailDTO } from "@/lib/types";

interface ScriptAnalysisViewProps {
  project: ProjectDetailDTO;
  canEdit: boolean;
  onSave: (patch: Partial<ProjectDetailDTO>) => Promise<void>;
}

export function ScriptAnalysisView({
  project,
  canEdit,
  onSave,
}: ScriptAnalysisViewProps) {
  const [sourceVideoTitle, setSourceVideoTitle] = useState(
    project.sourceVideoTitle || ""
  );
  const [sourceVideoUrl, setSourceVideoUrl] = useState(
    project.sourceVideoUrl || ""
  );
  const [analysisSummary, setAnalysisSummary] = useState(
    project.analysisSummary || ""
  );
  const [recreationScript, setRecreationScript] = useState(
    project.recreationScript || ""
  );
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await onSave({
        sourceVideoTitle,
        sourceVideoUrl,
        analysisSummary,
        recreationScript,
      });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 1800);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Source video bar */}
      <Card className="p-4 border border-zinc-200 bg-white shadow-none">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-zinc-500 flex items-center gap-1 mb-1.5">
                <Video className="w-3.5 h-3.5" />
                参考原视频标题
              </label>
              <Input
                disabled={!canEdit}
                value={sourceVideoTitle}
                onChange={(e) => setSourceVideoTitle(e.target.value)}
                placeholder="例如：爆款意式咖啡机 15s 测评原片"
                variant="secondary"
                className="w-full"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-500 flex items-center gap-1 mb-1.5">
                <ExternalLink className="w-3.5 h-3.5" />
                参考原视频链接
              </label>
              <div className="flex items-center gap-2">
                <Input
                  disabled={!canEdit}
                  value={sourceVideoUrl}
                  onChange={(e) => setSourceVideoUrl(e.target.value)}
                  placeholder="https://..."
                  variant="secondary"
                  className="flex-1"
                />
                {sourceVideoUrl && (
                  <a href={sourceVideoUrl} target="_blank" rel="noreferrer">
                    <Button variant="outline" size="sm">
                      打开原片
                    </Button>
                  </a>
                )}
              </div>
            </div>
          </div>

          {canEdit && (
            <Button
              variant="primary"
              isDisabled={saving}
              onPress={handleSave}
              className="font-semibold shrink-0"
            >
              {savedToast ? (
                <>
                  <Check className="w-4 h-4" /> 已保存
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {saving ? "保存中..." : "保存拆解与脚本"}
                </>
              )}
            </Button>
          )}
        </div>
      </Card>

      {/* Two-column Analysis & Recreation Script */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-0 overflow-hidden border border-zinc-200 bg-white shadow-none">
          <div className="px-5 py-3.5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/70">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-zinc-900">
                原片视频拆解分析
              </h3>
            </div>
            <span className="text-xs text-zinc-400">
              前3秒钩子 / 节奏曲线 / 视听亮点
            </span>
          </div>
          <textarea
            disabled={!canEdit}
            value={analysisSummary}
            onChange={(e) => setAnalysisSummary(e.target.value)}
            rows={18}
            placeholder="由外部 Agent 推送或手工填写原片拆解报告（支持 Markdown 结构）..."
            className="w-full p-5 text-sm leading-relaxed text-zinc-800 resize-y focus:outline-none disabled:bg-zinc-50/40 font-mono"
          />
        </Card>

        <Card className="p-0 overflow-hidden border border-zinc-200 bg-white shadow-none">
          <div className="px-5 py-3.5 border-b border-zinc-100 flex items-center justify-between bg-amber-50/40">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-zinc-900">
                二创总脚本 ({project.targetModel || "muse"})
              </h3>
            </div>
            <span className="text-xs text-zinc-400">
              改编主题 / 口播文案 / 风格设定
            </span>
          </div>
          <textarea
            disabled={!canEdit}
            value={recreationScript}
            onChange={(e) => setRecreationScript(e.target.value)}
            rows={18}
            placeholder="由外部 Agent 推送或手工编辑二创总脚本..."
            className="w-full p-5 text-sm leading-relaxed text-zinc-800 resize-y focus:outline-none disabled:bg-zinc-50/40 font-mono"
          />
        </Card>
      </div>
    </div>
  );
}
