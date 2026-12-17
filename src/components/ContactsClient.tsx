"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, Crown, UserCheck, Shield } from "lucide-react";
import { Avatar, Chip, Skeleton } from "@heroui/react";
import type { UserDTO } from "@/lib/types";

interface ContactRow {
  id: string;
  email: string;
  name: string;
  avatarColor: string;
  systemRole: "SUPER_ADMIN" | "USER";
  projectCount: number;
  createdAt: string;
}

export function ContactsClient({ currentUser }: { currentUser: UserDTO }) {
  const [users, setUsers] = useState<ContactRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [group, setGroup] = useState<"ALL" | "ADMIN" | "USER">("ALL");

  const isSuperAdmin = currentUser.systemRole === "SUPER_ADMIN";

  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((d) => setUsers(d.users || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleRoleToggle(target: ContactRow) {
    if (!isSuperAdmin || target.id === currentUser.id) return;
    const nextRole = target.systemRole === "SUPER_ADMIN" ? "USER" : "SUPER_ADMIN";
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: target.id, systemRole: nextRole }),
    });
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) => (u.id === target.id ? { ...u, systemRole: nextRole } : u))
      );
    }
  }

  const filtered = users.filter((u) => {
    if (group === "ADMIN") return u.systemRole === "SUPER_ADMIN";
    if (group === "USER") return u.systemRole !== "SUPER_ADMIN";
    return true;
  });

  return (
    <div className="flex-1 flex flex-col">
      {/* Top header */}
      <div className="h-16 px-8 bg-white border-b border-zinc-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <h1 className="text-lg font-bold text-zinc-900">我的联系人</h1>
          {isSuperAdmin && (
            <Chip size="sm" color="warning" variant="soft">
              <Crown className="w-3 h-3 mr-0.5" />
              <Chip.Label>超级管理员视图</Chip.Label>
            </Chip>
          )}
        </div>
        <span className="text-xs text-zinc-400">共 {users.length} 位成员</span>
      </div>

      {/* MediaStory two-pane Contacts layout */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Left group sidebar */}
        <div className="w-full md:w-56 bg-white border-b md:border-b-0 md:border-r border-zinc-100 p-5 space-y-2">
          <div className="text-xs font-semibold text-zinc-400 px-2.5 mb-2">
            分组
          </div>
          {(
            [
              { id: "ALL", label: "所有联系人", icon: Users, count: users.length },
              {
                id: "ADMIN",
                label: "超级管理员",
                icon: Crown,
                count: users.filter((u) => u.systemRole === "SUPER_ADMIN").length,
              },
              {
                id: "USER",
                label: "协作成员",
                icon: UserCheck,
                count: users.filter((u) => u.systemRole !== "SUPER_ADMIN").length,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = group === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setGroup(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition cursor-pointer ${
                  active
                    ? "bg-[#FFF8DB] text-zinc-900 font-semibold"
                    : "text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-zinc-400" />
                  {item.label}
                </span>
                <span className="text-xs text-zinc-400">{item.count}</span>
              </button>
            );
          })}
        </div>

        {/* Right member list */}
        <div className="flex-1 p-6 sm:p-8 bg-white/60">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-zinc-100 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-100 text-xs font-medium text-zinc-400 bg-zinc-50/50">
                    <th className="py-3.5 px-5">人员</th>
                    <th className="py-3.5 px-5">邮箱</th>
                    <th className="py-3.5 px-5">角色</th>
                    <th className="py-3.5 px-5">参与项目</th>
                    <th className="py-3.5 px-5 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filtered.map((u, idx) => (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className="hover:bg-zinc-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <Avatar size="sm">
                            <Avatar.Fallback
                              className="text-white text-xs font-bold"
                              style={{ backgroundColor: u.avatarColor }}
                            >
                              {u.name.slice(0, 1).toUpperCase()}
                            </Avatar.Fallback>
                          </Avatar>
                          <span className="text-sm font-medium text-zinc-900">
                            {u.name}
                            {u.id === currentUser.id && (
                              <span className="ml-1.5 text-[11px] text-zinc-400">
                                (我)
                              </span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-sm text-zinc-500">
                        {u.email}
                      </td>
                      <td className="py-3.5 px-5">
                        {u.systemRole === "SUPER_ADMIN" ? (
                          <Chip size="sm" color="warning" variant="soft">
                            <Crown className="w-3 h-3 mr-0.5" />
                            <Chip.Label>超级管理员</Chip.Label>
                          </Chip>
                        ) : (
                          <Chip size="sm" color="default" variant="soft">
                            <Chip.Label>成员</Chip.Label>
                          </Chip>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-sm text-zinc-500">
                        {u.projectCount} 个项目
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {isSuperAdmin && u.id !== currentUser.id ? (
                          <button
                            onClick={() => handleRoleToggle(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-zinc-600 hover:bg-zinc-100 cursor-pointer transition"
                          >
                            <Shield className="w-3.5 h-3.5 text-amber-500" />
                            {u.systemRole === "SUPER_ADMIN"
                              ? "降为成员"
                              : "设为超管"}
                          </button>
                        ) : (
                          <span className="text-xs text-zinc-300">—</span>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
