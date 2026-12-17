"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  X,
  Copy,
  Check,
  Sparkles,
} from "lucide-react";
import { type ShotDTO } from "@/lib/types";

interface StoryboardGridViewProps {
  shots: ShotDTO[];
  aspectRatio: string;
  canEdit?: boolean;
  onAddShot?: () => void;
}

function getAspectClass(ratio: string): string {
  switch (ratio) {
    case "9:16":
      return "aspect-[9/16]";
    case "2.35:1":
      return "aspect-[21/9]";
    case "1:1":
      return "aspect-square";
    default:
      return "aspect-video";
  }
}

export function StoryboardGridView({
  shots,
  aspectRatio,
  canEdit,
  onAddShot,
}: StoryboardGridViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [slideshowOpen, setSlideshowOpen] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  const currentSlide = shots[slideIndex];

  // Auto-advance slideshow by each shot's durationSec
  useEffect(() => {
    if (!slideshowOpen || !playing || shots.length === 0) return;
    const ms = Math.max(1200, (currentSlide?.durationSec || 3) * 1000);
    const timer = setTimeout(() => {
      setSlideIndex((prev) => (prev + 1) % shots.length);
    }, ms);
    return () => clearTimeout(timer);
  }, [slideshowOpen, playing, slideIndex, shots.length, currentSlide?.durationSec]);

  // Keyboard navigation in slideshow
  useEffect(() => {
    if (!slideshowOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSlideshowOpen(false);
      else if (e.key === "ArrowRight")
        setSlideIndex((prev) => (prev + 1) % shots.length);
      else if (e.key === "ArrowLeft")
        setSlideIndex((prev) => (prev - 1 + shots.length) % shots.length);
      else if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [slideshowOpen, shots.length]);

  function copyPrompt(shotId: string, prompt: string) {
    navigator.clipboard.writeText(prompt);
    setCopiedId(shotId);
    setTimeout(() => setCopiedId(null), 1600);
  }

  const gridCols =
    aspectRatio === "9:16"
      ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

  return (
    <div className="space-y-5">
      {/* MediaStory Exact Storyboard Header */}
      <div className="no-print flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-zinc-900">预览故事板</h2>
          {canEdit && onAddShot && (
            <button
              type="button"
              onClick={onAddShot}
              className="px-3.5 py-2 rounded-xl bg-[#FFE066] hover:bg-[#FFD21E] text-zinc-900 text-xs font-semibold flex items-center gap-1 transition cursor-pointer shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.4]" />
              新建镜头
            </button>
          )}
        </div>

        <button
          type="button"
          disabled={shots.length === 0}
          onClick={() => {
            setSlideIndex(0);
            setPlaying(true);
            setSlideshowOpen(true);
          }}
          className="px-4 py-2 rounded-full bg-white border border-zinc-200/80 hover:bg-zinc-50 text-zinc-700 text-xs font-medium flex items-center gap-1.5 shadow-2xs transition cursor-pointer disabled:opacity-40"
        >
          <Play className="w-3.5 h-3.5 fill-zinc-700" />
          放映模式
        </button>
      </div>

      {/* Storyboard Cards Grid */}
      {shots.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-zinc-200 py-20 text-center text-sm text-zinc-400">
          当前还没有镜头，点击上方「+ 新建镜头」即可开始。
        </div>
      ) : (
        <div className={`grid ${gridCols} gap-5`}>
          {shots.map((shot, idx) => (
            <motion.div
              key={shot.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.03, 0.25) }}
              whileHover={{ y: -3 }}
              className="print-break-inside-avoid bg-white rounded-2xl border border-zinc-100 shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.08)] overflow-hidden flex flex-col transition-shadow"
            >
              {/* Frame */}
              <div
                onClick={() => {
                  setSlideIndex(idx);
                  setPlaying(false);
                  setSlideshowOpen(true);
                }}
                className={`relative w-full ${getAspectClass(
                  aspectRatio
                )} bg-[#F2F3F5] overflow-hidden flex items-center justify-center cursor-pointer`}
              >
                {shot.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={shot.imageUrl}
                    alt={`镜头 ${shot.shotNumber}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs text-zinc-400">未添加图片</span>
                )}

                <div className="absolute bottom-2 left-2 flex gap-1">
                  {shot.shotSize && (
                    <span className="px-1.5 py-0.5 rounded bg-black/60 text-white text-[10px]">
                      {shot.shotSize}
                    </span>
                  )}
                  <span className="px-1.5 py-0.5 rounded bg-black/60 text-white text-[10px]">
                    {shot.durationSec}s
                  </span>
                </div>
              </div>

              {/* Clean Content + Footer */}
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                <p className="text-xs text-zinc-700 leading-relaxed line-clamp-3">
                  {shot.visualContent || (
                    <span className="text-zinc-400">无内容</span>
                  )}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-100 text-[11px] text-zinc-400">
                  <span className="font-medium text-zinc-500">
                    镜头 {shot.shotNumber}
                  </span>
                  {shot.musePrompt && (
                    <button
                      type="button"
                      onClick={() => copyPrompt(shot.id, shot.musePrompt)}
                      className="no-print inline-flex items-center gap-1 text-zinc-500 hover:text-amber-600 cursor-pointer transition"
                      title="复制 Muse Prompt"
                    >
                      {copiedId === shot.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-500" />
                          已复制
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3" />
                          <Copy className="w-3 h-3" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Fullscreen Animated 放映模式 (Slideshow Player) */}
      <AnimatePresence>
        {slideshowOpen && currentSlide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-zinc-950/95 backdrop-blur-md flex flex-col text-white"
          >
            {/* Top bar */}
            <div className="h-14 px-6 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-3 text-sm">
                <span className="px-2 py-0.5 rounded-md bg-[#FFD21E] text-zinc-950 font-bold text-xs">
                  镜头 {currentSlide.shotNumber}
                </span>
                <span className="text-zinc-400 text-xs">
                  {slideIndex + 1} / {shots.length} · {currentSlide.durationSec}s
                  {currentSlide.shotSize ? ` · ${currentSlide.shotSize}` : ""}
                </span>
              </div>
              <button
                onClick={() => setSlideshowOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Animated Progress Bar */}
            <div className="h-1 bg-white/10 w-full overflow-hidden">
              <motion.div
                key={`${slideIndex}-${playing}`}
                initial={{ width: "0%" }}
                animate={{ width: playing ? "100%" : "0%" }}
                transition={{
                  duration: Math.max(1.2, currentSlide.durationSec || 3),
                  ease: "linear",
                }}
                className="h-full bg-[#FFD21E]"
              />
            </div>

            {/* Center Stage */}
            <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden">
              <button
                onClick={() =>
                  setSlideIndex((prev) => (prev - 1 + shots.length) % shots.length)
                }
                className="absolute left-6 p-3 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer z-10"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.id}
                  initial={{ opacity: 0, scale: 0.96, x: 24 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.96, x: -24 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="max-w-4xl max-h-[68vh] flex flex-col items-center justify-center"
                >
                  {currentSlide.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentSlide.imageUrl}
                      alt={`镜头 ${currentSlide.shotNumber}`}
                      className="max-h-[62vh] rounded-2xl shadow-2xl object-contain"
                    />
                  ) : (
                    <div className="w-80 h-48 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-500 text-sm">
                      未添加画面
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <button
                onClick={() => setSlideIndex((prev) => (prev + 1) % shots.length)}
                className="absolute right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer z-10"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* Bottom Subtitle + Play Controls */}
            <div className="px-8 py-5 border-t border-white/10 bg-black/40 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="max-w-2xl text-center sm:text-left">
                <p className="text-sm text-white font-medium">
                  {currentSlide.visualContent || "（暂无画面内容描述）"}
                </p>
                {currentSlide.audioContent && (
                  <p className="text-xs text-zinc-400 mt-1">
                    {currentSlide.audioContent}
                  </p>
                )}
              </div>

              <button
                onClick={() => setPlaying((p) => !p)}
                className="px-4 py-2 rounded-full bg-[#FFD21E] hover:bg-[#f5c400] text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition"
              >
                {playing ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-zinc-950" /> 暂停放映
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-zinc-950" /> 继续放映
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
