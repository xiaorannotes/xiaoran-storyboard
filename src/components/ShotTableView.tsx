"use client";

import { useState, useRef } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Menu,
  Plus,
  Trash2,
  SlidersHorizontal,
  Upload,
  Copy,
  Check,
  Sparkles,
  Maximize2,
  CheckSquare,
  ChevronDown,
} from "lucide-react";
import { Button, Dropdown, Modal, Popover } from "@heroui/react";
import {
  CAMERA_MOVE_OPTIONS,
  SHOT_SIZE_OPTIONS,
  type ShotDTO,
} from "@/lib/types";

interface ShotTableViewProps {
  projectId: string;
  shots: ShotDTO[];
  aspectRatio: string;
  canEdit: boolean;
  onShotsChange: (shots: ShotDTO[]) => void;
}

interface ColumnVisibility {
  cameraMove: boolean;
  audioContent: boolean;
  notes: boolean;
  sourceTimecode: boolean;
  sourceAnalysis: boolean;
  recreationNote: boolean;
  musePrompt: boolean;
}

const DEFAULT_COLUMNS: ColumnVisibility = {
  cameraMove: false,
  audioContent: false,
  notes: true,
  sourceTimecode: false,
  sourceAnalysis: false,
  recreationNote: false,
  musePrompt: false,
};

const COLUMN_LABELS: Record<keyof ColumnVisibility, string> = {
  cameraMove: "镜头运动",
  audioContent: "声音 / 台词",
  notes: "备注",
  sourceTimecode: "原片时间轴",
  sourceAnalysis: "原片拆解",
  recreationNote: "二创要点",
  musePrompt: "Muse 提示词",
};

interface SortableShotRowProps {
  shot: ShotDTO;
  aspectRatio: string;
  canEdit: boolean;
  selectMode: boolean;
  selected: boolean;
  cols: ColumnVisibility;
  onToggleSelect: (id: string) => void;
  onUpdateField: (shotId: string, patch: Partial<ShotDTO>) => Promise<void>;
  onDeleteShot: (shotId: string) => Promise<void>;
  onPreviewImg: (url: string, title: string) => void;
}

function SortableShotRow({
  shot,
  aspectRatio,
  canEdit,
  selectMode,
  selected,
  cols,
  onToggleSelect,
  onUpdateField,
  onDeleteShot,
  onPreviewImg,
}: SortableShotRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: shot.id, disabled: !canEdit });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.65 : 1,
    zIndex: isDragging ? 20 : undefined,
  };

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        await onUpdateField(shot.id, { imageUrl: data.url });
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function copyMusePrompt() {
    if (!shot.musePrompt) return;
    navigator.clipboard.writeText(shot.musePrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 1500);
  }

  const frameBoxClass =
    aspectRatio === "9:16"
      ? "w-24 h-40"
      : aspectRatio === "1:1"
      ? "w-32 h-32"
      : "w-48 h-28";

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`group/row border-b border-zinc-100 last:border-b-0 hover:bg-zinc-50/40 transition-colors ${
        selected ? "bg-[#FFFBEB]" : "bg-white"
      }`}
    >
      {/* 排序 (MediaStory circular ≡ drag handle + optional select circle) */}
      <td className="px-3 py-4 w-20 text-center align-middle border-r border-dashed border-zinc-200/80">
        <div className="flex items-center justify-center gap-2">
          {canEdit && (
            <button
              {...attributes}
              {...listeners}
              title="拖拽排序"
              className="no-print w-8 h-8 rounded-full bg-white border border-zinc-100 shadow-xs text-zinc-400 hover:text-zinc-800 hover:border-zinc-200 flex items-center justify-center cursor-grab active:cursor-grabbing transition"
            >
              <Menu className="w-3.5 h-3.5" />
            </button>
          )}
          {canEdit && selectMode && (
            <input
              type="checkbox"
              checked={selected}
              onChange={() => onToggleSelect(shot.id)}
              aria-label={`选择镜头 ${shot.shotNumber}`}
              className="no-print w-4 h-4 rounded-full border-zinc-300 accent-[#FFD21E] cursor-pointer"
            />
          )}
        </div>
      </td>

      {/* 镜号 */}
      <td className="px-3 py-4 w-20 text-center align-middle border-r border-dashed border-zinc-200/80">
        <input
          type="text"
          disabled={!canEdit}
          defaultValue={shot.shotNumber}
          onBlur={(e) => {
            if (e.target.value !== shot.shotNumber) {
              onUpdateField(shot.id, { shotNumber: e.target.value });
            }
          }}
          className="w-10 text-center font-medium text-sm text-zinc-800 bg-transparent hover:bg-zinc-100 focus:bg-white rounded-md py-1 focus:outline-none focus:ring-2 focus:ring-[#FFD21E]"
        />
        {cols.sourceTimecode && (
          <input
            type="text"
            disabled={!canEdit}
            defaultValue={shot.sourceTimecode}
            placeholder="00:00"
            onBlur={(e) => {
              if (e.target.value !== shot.sourceTimecode) {
                onUpdateField(shot.id, { sourceTimecode: e.target.value });
              }
            }}
            className="mt-1 w-full text-center text-[11px] font-mono text-zinc-400 bg-transparent focus:outline-none"
          />
        )}
      </td>

      {/* 画面 (MediaStory clean shadowed white frame card with centered +) */}
      <td className="px-4 py-4 w-56 align-middle border-r border-dashed border-zinc-200/80">
        <div className="flex justify-center">
          <div
            className={`relative ${frameBoxClass} rounded-xl bg-white border border-zinc-100 shadow-[0_2px_12px_rgba(0,0,0,0.05)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.09)] overflow-hidden flex items-center justify-center group/img transition-shadow`}
          >
            {shot.imageUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={shot.imageUrl}
                  alt={`镜 ${shot.shotNumber}`}
                  className="w-full h-full object-cover"
                />
                <div className="no-print absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onPreviewImg(shot.imageUrl, `镜头 ${shot.shotNumber} 画面`)
                    }
                    title="查看大图"
                    className="p-2 rounded-full bg-white/90 text-zinc-900 hover:bg-white cursor-pointer transition"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="替换图片"
                      className="p-2 rounded-full bg-[#FFD21E] text-zinc-950 hover:bg-[#f5c400] cursor-pointer transition"
                    >
                      <Upload className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <button
                type="button"
                disabled={!canEdit || uploading}
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-full flex flex-col items-center justify-center text-zinc-400 hover:text-zinc-800 transition cursor-pointer disabled:cursor-default"
              >
                <Plus className="w-5 h-5 stroke-[2.2]" />
                {uploading && <span className="text-[11px] mt-1">上传中...</span>}
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </td>

      {/* 景别 */}
      <td className="px-3 py-4 w-28 align-middle text-center border-r border-dashed border-zinc-200/80">
        <select
          disabled={!canEdit}
          value={shot.shotSize}
          onChange={(e) => onUpdateField(shot.id, { shotSize: e.target.value })}
          className="w-full text-center px-1.5 py-1.5 rounded-lg bg-transparent hover:bg-zinc-100/80 focus:bg-white text-xs text-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#FFD21E] cursor-pointer disabled:cursor-default"
        >
          <option value="">输入景别</option>
          {SHOT_SIZE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        {cols.cameraMove && (
          <select
            disabled={!canEdit}
            value={shot.cameraMove}
            onChange={(e) =>
              onUpdateField(shot.id, { cameraMove: e.target.value })
            }
            className="mt-1.5 w-full text-center px-1.5 py-1 rounded-lg bg-zinc-50 text-[11px] text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#FFD21E]"
          >
            <option value="">运镜</option>
            {CAMERA_MOVE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        )}
      </td>

      {/* 时长 (秒) */}
      <td className="px-3 py-4 w-24 align-middle text-center border-r border-dashed border-zinc-200/80">
        <input
          type="number"
          step="0.5"
          min="0"
          disabled={!canEdit}
          defaultValue={shot.durationSec}
          onBlur={(e) => {
            const val = parseFloat(e.target.value);
            if (!Number.isNaN(val) && val !== shot.durationSec) {
              onUpdateField(shot.id, { durationSec: val });
            }
          }}
          className="w-16 text-center px-1.5 py-1.5 rounded-lg bg-transparent hover:bg-zinc-100/80 focus:bg-white text-xs font-mono text-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#FFD21E]"
        />
      </td>

      {/* 内容 */}
      <td className="px-3 py-4 min-w-[220px] align-middle border-r border-dashed border-zinc-200/80">
        <textarea
          rows={3}
          disabled={!canEdit}
          defaultValue={shot.visualContent}
          placeholder="输入内容"
          onBlur={(e) => {
            if (e.target.value !== shot.visualContent) {
              onUpdateField(shot.id, { visualContent: e.target.value });
            }
          }}
          className="w-full p-2 rounded-lg bg-transparent hover:bg-zinc-50 focus:bg-white text-xs leading-relaxed text-zinc-800 placeholder:text-zinc-300 resize-y focus:outline-none focus:ring-2 focus:ring-[#FFD21E]"
        />
      </td>

      {/* 备注 */}
      {cols.notes && (
        <td className="px-3 py-4 min-w-[180px] align-middle border-r border-dashed border-zinc-200/80">
          <textarea
            rows={3}
            disabled={!canEdit}
            defaultValue={shot.notes}
            placeholder="输入备注"
            onBlur={(e) => {
              if (e.target.value !== shot.notes) {
                onUpdateField(shot.id, { notes: e.target.value });
              }
            }}
            className="w-full p-2 rounded-lg bg-transparent hover:bg-zinc-50 focus:bg-white text-xs leading-relaxed text-zinc-600 placeholder:text-zinc-300 resize-y focus:outline-none focus:ring-2 focus:ring-[#FFD21E]"
          />
        </td>
      )}

      {/* Optional: 声音 */}
      {cols.audioContent && (
        <td className="px-3 py-4 min-w-[180px] align-middle border-r border-dashed border-zinc-200/80">
          <textarea
            rows={3}
            disabled={!canEdit}
            defaultValue={shot.audioContent}
            placeholder="台词 / 音效 / BGM"
            onBlur={(e) => {
              if (e.target.value !== shot.audioContent) {
                onUpdateField(shot.id, { audioContent: e.target.value });
              }
            }}
            className="w-full p-2 rounded-lg bg-transparent hover:bg-zinc-50 focus:bg-white text-xs leading-relaxed text-zinc-700 placeholder:text-zinc-300 resize-y focus:outline-none focus:ring-2 focus:ring-[#FFD21E]"
          />
        </td>
      )}

      {/* Optional: 原片拆解 */}
      {cols.sourceAnalysis && (
        <td className="px-3 py-4 min-w-[190px] align-middle border-r border-dashed border-zinc-200/80">
          <textarea
            rows={3}
            disabled={!canEdit}
            defaultValue={shot.sourceAnalysis}
            placeholder="原片拆解"
            onBlur={(e) => {
              if (e.target.value !== shot.sourceAnalysis) {
                onUpdateField(shot.id, { sourceAnalysis: e.target.value });
              }
            }}
            className="w-full p-2 rounded-lg bg-transparent hover:bg-zinc-50 focus:bg-white text-xs leading-relaxed text-zinc-700 placeholder:text-zinc-300 resize-y focus:outline-none focus:ring-2 focus:ring-[#FFD21E]"
          />
        </td>
      )}

      {/* Optional: 二创要点 */}
      {cols.recreationNote && (
        <td className="px-3 py-4 min-w-[190px] align-middle border-r border-dashed border-zinc-200/80">
          <textarea
            rows={3}
            disabled={!canEdit}
            defaultValue={shot.recreationNote}
            placeholder="二创要点"
            onBlur={(e) => {
              if (e.target.value !== shot.recreationNote) {
                onUpdateField(shot.id, { recreationNote: e.target.value });
              }
            }}
            className="w-full p-2 rounded-lg bg-transparent hover:bg-zinc-50 focus:bg-white text-xs leading-relaxed text-zinc-700 placeholder:text-zinc-300 resize-y focus:outline-none focus:ring-2 focus:ring-[#FFD21E]"
          />
        </td>
      )}

      {/* Optional: Muse 提示词 */}
      {cols.musePrompt && (
        <td className="px-3 py-4 min-w-[230px] align-middle border-r border-dashed border-zinc-200/80">
          <div className="relative">
            <textarea
              rows={3}
              disabled={!canEdit}
              defaultValue={shot.musePrompt}
              placeholder="Muse Prompt"
              onBlur={(e) => {
                if (e.target.value !== shot.musePrompt) {
                  onUpdateField(shot.id, { musePrompt: e.target.value });
                }
              }}
              className="w-full p-2 pr-8 rounded-lg bg-zinc-50/60 hover:bg-zinc-50 focus:bg-white text-xs font-mono leading-relaxed text-zinc-700 placeholder:text-zinc-300 resize-y focus:outline-none focus:ring-2 focus:ring-[#FFD21E]"
            />
            {shot.musePrompt && (
              <button
                type="button"
                onClick={copyMusePrompt}
                title="复制 Muse Prompt"
                className="no-print absolute top-1.5 right-1.5 p-1 rounded-md bg-white border border-zinc-200 text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                {copiedPrompt ? (
                  <Check className="w-3 h-3 text-emerald-500" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            )}
          </div>
        </td>
      )}

      {/* Row Delete Action */}
      {canEdit && (
        <td className="no-print px-2 py-4 w-12 text-center align-middle">
          <button
            type="button"
            onClick={() => onDeleteShot(shot.id)}
            title="删除该镜头"
            className="p-1.5 rounded-full text-zinc-300 opacity-0 group-hover/row:opacity-100 hover:text-red-500 hover:bg-red-50 transition cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </td>
      )}
    </tr>
  );
}

export function ShotTableView({
  projectId,
  shots,
  aspectRatio,
  canEdit,
  onShotsChange,
}: ShotTableViewProps) {
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [cols, setCols] = useState<ColumnVisibility>(DEFAULT_COLUMNS);
  const [adding, setAdding] = useState(false);
  const [previewImg, setPreviewImg] = useState<{
    url: string;
    title: string;
  } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  async function handleAddShots(count: number) {
    setAdding(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/shots`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count }),
      });
      const data = await res.json();
      if (res.ok && data.shots) {
        onShotsChange([...shots, ...data.shots]);
      }
    } finally {
      setAdding(false);
    }
  }

  async function handleUpdateField(shotId: string, patch: Partial<ShotDTO>) {
    onShotsChange(
      shots.map((s) => (s.id === shotId ? { ...s, ...patch } : s))
    );
    await fetch(`/api/projects/${projectId}/shots/${shotId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
  }

  async function handleDeleteShot(shotId: string) {
    const res = await fetch(`/api/projects/${projectId}/shots/${shotId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const remaining = shots
        .filter((s) => s.id !== shotId)
        .map((s, idx) => ({ ...s, orderIndex: idx, shotNumber: String(idx + 1) }));
      onShotsChange(remaining);
      setSelectedIds((prev) => prev.filter((id) => id !== shotId));
    }
  }

  async function handleBatchDelete() {
    if (selectedIds.length === 0) return;
    if (!confirm(`确认删除选中的 ${selectedIds.length} 个镜头吗？`)) return;
    const res = await fetch(`/api/projects/${projectId}/shots`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shotIds: selectedIds }),
    });
    const data = await res.json();
    if (res.ok && data.shots) {
      onShotsChange(data.shots);
      setSelectedIds([]);
      setSelectMode(false);
    }
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = shots.findIndex((s) => s.id === active.id);
    const newIndex = shots.findIndex((s) => s.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const reordered = arrayMove(shots, oldIndex, newIndex).map((s, idx) => ({
      ...s,
      orderIndex: idx,
      shotNumber: String(idx + 1),
    }));
    onShotsChange(reordered);

    await fetch(`/api/projects/${projectId}/shots`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: reordered.map((s) => s.id) }),
    });
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }

  return (
    <div className="space-y-4">
      {/* MediaStory Exact Action Row: Left "制作分镜 + 新建 ▾" / Right "选择 + 列设置" */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-zinc-900">制作分镜</h2>

          {canEdit && (
            <div className="inline-flex items-center rounded-xl bg-[#FFE066] hover:bg-[#FFD21E] transition shadow-2xs overflow-hidden">
              <button
                type="button"
                disabled={adding}
                onClick={() => handleAddShots(1)}
                className="px-3.5 py-2 text-xs font-semibold text-zinc-900 flex items-center gap-1 cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.4]" />
                新建
              </button>
              <div className="w-px h-4 bg-amber-600/20" />
              <Dropdown>
                <Button
                  size="sm"
                  variant="ghost"
                  isIconOnly
                  aria-label="批量新建镜头"
                  className="h-8 w-7 min-w-7 rounded-none text-zinc-800 hover:bg-black/5"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </Button>
                <Dropdown.Popover placement="bottom start">
                  <Dropdown.Menu
                    aria-label="批量新建"
                    onAction={(k) => handleAddShots(Number(k))}
                  >
                    <Dropdown.Item id="1" textValue="新建 1 个镜头">
                      +1 新建 1 个镜头
                    </Dropdown.Item>
                    <Dropdown.Item id="5" textValue="批量新建 5 个镜头">
                      +5 批量新建 5 个镜头
                    </Dropdown.Item>
                    <Dropdown.Item id="10" textValue="批量新建 10 个镜头">
                      +10 批量新建 10 个镜头
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
            </div>
          )}

          {canEdit && selectMode && selectedIds.length > 0 && (
            <Button size="sm" variant="danger-soft" onPress={handleBatchDelete}>
              <Trash2 className="w-3.5 h-3.5" />
              删除选中 ({selectedIds.length})
            </Button>
          )}
        </div>

        {/* Right pill controls */}
        <div className="flex items-center gap-2">
          {canEdit && (
            <button
              type="button"
              onClick={() => {
                setSelectMode((v) => !v);
                setSelectedIds([]);
              }}
              className={`px-3.5 py-2 rounded-full text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer shadow-2xs ${
                selectMode
                  ? "bg-zinc-900 text-white border-zinc-900"
                  : "bg-white text-zinc-700 border-zinc-200/80 hover:bg-zinc-50"
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              {selectMode ? "退出选择" : "选择"}
            </button>
          )}

          <Popover>
            <Button
              size="sm"
              variant="outline"
              className="rounded-full bg-white border-zinc-200/80 text-zinc-700 font-medium text-xs px-3.5 h-8.5 shadow-2xs"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              列设置
            </Button>
            <Popover.Content placement="bottom end" className="w-52 p-3 bg-white shadow-xl border border-zinc-200">
              <Popover.Dialog className="space-y-2">
                <Popover.Heading className="text-xs font-semibold text-zinc-400 pb-1.5 border-b border-zinc-100">
                  显示 / 隐藏列
                </Popover.Heading>
                <div className="space-y-1 pt-0.5">
                  {(Object.keys(COLUMN_LABELS) as (keyof ColumnVisibility)[]).map(
                    (key) => (
                      <label
                        key={key}
                        className="flex items-center gap-2.5 px-1.5 py-1.5 rounded-lg hover:bg-zinc-50 text-xs text-zinc-700 cursor-pointer select-none"
                      >
                        <input
                          type="checkbox"
                          checked={cols[key]}
                          onChange={() =>
                            setCols((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                          className="w-3.5 h-3.5 rounded border-zinc-300 accent-[#FFD21E] cursor-pointer"
                        />
                        <span>{COLUMN_LABELS[key]}</span>
                      </label>
                    )
                  )}
                </div>
              </Popover.Dialog>
            </Popover.Content>
          </Popover>
        </div>
      </div>

      {/* MediaStory Clean Rounded Table Card */}
      <div className="bg-white rounded-2xl border border-zinc-100 shadow-[0_1px_8px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-[#F3F5F7] text-xs font-semibold text-zinc-600">
                  <th className="px-3 py-3 w-20 text-center">排序</th>
                  <th className="px-3 py-3 w-20 text-center">镜号</th>
                  <th className="px-4 py-3 w-56 text-center">画面</th>
                  <th className="px-3 py-3 w-28 text-center">景别</th>
                  <th className="px-3 py-3 w-24 text-center">时长 (秒)</th>
                  <th className="px-3 py-3 min-w-[220px] text-center">内容</th>
                  {cols.notes && (
                    <th className="px-3 py-3 min-w-[180px] text-center">备注</th>
                  )}
                  {cols.audioContent && (
                    <th className="px-3 py-3 min-w-[180px] text-center">声音</th>
                  )}
                  {cols.sourceAnalysis && (
                    <th className="px-3 py-3 min-w-[190px] text-center">
                      原片拆解
                    </th>
                  )}
                  {cols.recreationNote && (
                    <th className="px-3 py-3 min-w-[190px] text-center">
                      二创要点
                    </th>
                  )}
                  {cols.musePrompt && (
                    <th className="px-3 py-3 min-w-[230px] text-center">
                      <span className="inline-flex items-center gap-1 text-amber-700">
                        <Sparkles className="w-3.5 h-3.5" />
                        Muse 提示词
                      </span>
                    </th>
                  )}
                  {canEdit && (
                    <th className="no-print px-2 py-3 w-12 text-center">
                      <button
                        type="button"
                        onClick={() => handleAddShots(1)}
                        title="快速追加一镜"
                        className="p-1 rounded-md text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70 transition cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                <SortableContext
                  items={shots.map((s) => s.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {shots.map((shot) => (
                    <SortableShotRow
                      key={shot.id}
                      shot={shot}
                      aspectRatio={aspectRatio}
                      canEdit={canEdit}
                      selectMode={selectMode}
                      selected={selectedIds.includes(shot.id)}
                      cols={cols}
                      onToggleSelect={toggleSelect}
                      onUpdateField={handleUpdateField}
                      onDeleteShot={handleDeleteShot}
                      onPreviewImg={(url, title) => setPreviewImg({ url, title })}
                    />
                  ))}
                </SortableContext>
              </tbody>
            </table>
          </DndContext>

          {shots.length === 0 && (
            <div className="py-16 text-center text-sm text-zinc-400">
              还没有镜头，点击左上角「+ 新建」或让外部 Agent 推送分镜即可开始。
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      <Modal
        isOpen={Boolean(previewImg)}
        onOpenChange={(open) => !open && setPreviewImg(null)}
      >
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className="sm:max-w-3xl bg-white border border-zinc-200 shadow-2xl">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>{previewImg?.title}</Modal.Heading>
              </Modal.Header>
              <Modal.Body className="flex items-center justify-center">
                {previewImg && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewImg.url}
                    alt={previewImg.title}
                    className="max-h-[75vh] rounded-xl object-contain"
                  />
                )}
              </Modal.Body>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}
