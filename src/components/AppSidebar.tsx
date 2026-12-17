"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FolderKanban, Users, Bot, LogOut, Crown } from "lucide-react";
import { Avatar } from "@heroui/react";
import { BrandLogo } from "./BrandLogo";
import type { UserDTO } from "@/lib/types";

interface AppSidebarProps {
  user: UserDTO;
}

const NAV_ITEMS = [
  { href: "/projects", label: "项目", icon: FolderKanban },
  { href: "/contacts", label: "联系人", icon: Users },
  { href: "/agent", label: "Agent", icon: Bot },
];

export function AppSidebar({ user }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const isSuperAdmin = user.systemRole === "SUPER_ADMIN";

  return (
    <aside className="no-print w-[76px] shrink-0 bg-white border-r border-zinc-100 flex flex-col items-center justify-between py-5 sticky top-0 h-screen z-30 select-none">
      {/* Top: Brand Logo + Vertical Icon Nav */}
      <div className="flex flex-col items-center gap-6 w-full px-2">
        <Link href="/projects" className="group" title="小染分镜">
          <motion.div
            whileHover={{ scale: 1.07, rotate: -2 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
          >
            <BrandLogo size={38} />
          </motion.div>
        </Link>

        <div className="w-8 h-px bg-zinc-100" />

        <nav className="flex flex-col items-center gap-2 w-full">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative w-full flex flex-col items-center justify-center py-2.5 rounded-2xl transition-colors group"
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-2xl bg-[#FFF8DB] border border-[#FFE57F]/60"
                  />
                )}
                <Icon
                  className={`relative z-10 w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                    active ? "text-amber-600 stroke-[2.2]" : "text-zinc-400 group-hover:text-zinc-700"
                  }`}
                />
                <span
                  className={`relative z-10 text-[11px] mt-1 font-medium ${
                    active ? "text-zinc-900 font-semibold" : "text-zinc-500 group-hover:text-zinc-800"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Account Avatar + Super Admin Badge + Logout */}
      <div className="flex flex-col items-center gap-2 w-full px-2">
        <div
          className="flex flex-col items-center gap-1"
          title={`${user.name} (${user.email})${isSuperAdmin ? " · 超级管理员" : ""}`}
        >
          <div className="relative">
            <Avatar size="sm" className="w-9 h-9 ring-2 ring-zinc-100">
              <Avatar.Fallback
                className="text-white text-xs font-bold"
                style={{ backgroundColor: user.avatarColor }}
              >
                {user.name.slice(0, 1).toUpperCase()}
              </Avatar.Fallback>
            </Avatar>
            {isSuperAdmin && (
              <span
                title="超级管理员"
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FFD21E] text-zinc-950 flex items-center justify-center shadow-xs ring-2 ring-white"
              >
                <Crown className="w-2.5 h-2.5 stroke-[2.5]" />
              </span>
            )}
          </div>
          <span className="text-[10px] text-zinc-500 font-medium max-w-[60px] truncate">
            {isSuperAdmin ? "超管" : user.name}
          </span>
        </div>

        <button
          onClick={handleLogout}
          title="退出登录"
          className="p-2 rounded-xl text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
