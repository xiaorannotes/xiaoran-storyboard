"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FolderKanban, Bot, LogOut } from "lucide-react";
import { Avatar, Button } from "@heroui/react";
import { BrandLogo } from "./BrandLogo";
import type { UserDTO } from "@/lib/types";

interface TopNavProps {
  user: UserDTO;
}

export function TopNav({ user }: TopNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="no-print sticky top-0 z-30 h-14 bg-white/95 backdrop-blur border-b border-zinc-200">
      <div className="max-w-[1600px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/projects" className="flex items-center gap-2.5 group">
            <BrandLogo size={34} className="shadow-xs group-hover:scale-105 transition-transform" />
            <div className="flex flex-col leading-none">
              <span className="font-bold text-[15px] tracking-tight text-zinc-900">
                小染分镜
              </span>
              <span className="text-[10px] font-medium text-zinc-400 tracking-wider mt-0.5">
                XIAORAN
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-1">
            <Link
              href="/projects"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition ${
                pathname.startsWith("/projects")
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
              }`}
            >
              <FolderKanban className="w-4 h-4" />
              我的项目
            </Link>
            <Link
              href="/agent"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition ${
                pathname.startsWith("/agent")
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
              }`}
            >
              <Bot className="w-4 h-4" />
              Agent 接入 (Muse)
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-zinc-100 border border-zinc-200/80">
            <Avatar size="sm" className="w-6 h-6">
              <Avatar.Fallback
                className="text-white text-xs font-bold"
                style={{ backgroundColor: user.avatarColor }}
              >
                {user.name.slice(0, 1).toUpperCase()}
              </Avatar.Fallback>
            </Avatar>
            <span className="text-sm font-medium text-zinc-800 max-w-[120px] truncate hidden sm:inline">
              {user.name}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            isIconOnly
            aria-label="退出登录"
            onPress={handleLogout}
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
