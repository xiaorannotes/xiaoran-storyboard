"use client";

import { useState } from "react";
import { UserPlus, Trash2, Shield } from "lucide-react";
import {
  Alert,
  Avatar,
  Button,
  Chip,
  Input,
  Modal,
} from "@heroui/react";
import type { ProjectMemberDTO } from "@/lib/types";

interface MembersModalProps {
  projectId: string;
  members: ProjectMemberDTO[];
  isOwner: boolean;
  onClose: () => void;
  onChanged: (members: ProjectMemberDTO[]) => void;
}

export function MembersModal({
  projectId,
  members,
  isOwner,
  onClose,
  onChanged,
}: MembersModalProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"EDITOR" | "VIEWER">("EDITOR");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "邀请失败");
        return;
      }
      onChanged([...members, data.member]);
      setEmail("");
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleChange(memberId: string, newRole: "EDITOR" | "VIEWER") {
    const res = await fetch(`/api/projects/${projectId}/members`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId, role: newRole }),
    });
    if (res.ok) {
      const data = await res.json();
      onChanged(members.map((m) => (m.id === memberId ? data.member : m)));
    }
  }

  async function handleRemove(memberId: string) {
    const res = await fetch(
      `/api/projects/${projectId}/members?memberId=${encodeURIComponent(memberId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      onChanged(members.filter((m) => m.id !== memberId));
    }
  }

  return (
    <Modal isOpen onOpenChange={(open) => !open && onClose()}>
      <Modal.Backdrop>
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-lg bg-white border border-zinc-200 shadow-2xl">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Icon className="bg-amber-100 text-amber-600">
                <Shield className="w-4 h-4" />
              </Modal.Icon>
              <Modal.Heading>团队协作与权限</Modal.Heading>
            </Modal.Header>

            <Modal.Body className="space-y-4">
              {isOwner && (
                <form onSubmit={handleInvite} className="space-y-2.5">
                  <label className="block text-xs font-semibold text-zinc-600">
                    通过注册邮箱邀请协作成员
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="输入成员的注册邮箱"
                      variant="secondary"
                      className="flex-1"
                    />
                    <select
                      value={role}
                      onChange={(e) =>
                        setRole(e.target.value as "EDITOR" | "VIEWER")
                      }
                      className="px-2.5 py-2 rounded-xl border border-zinc-200 text-sm bg-zinc-50"
                    >
                      <option value="EDITOR">可编辑</option>
                      <option value="VIEWER">仅查看</option>
                    </select>
                    <Button
                      type="submit"
                      variant="primary"
                      isDisabled={loading}
                      className="font-semibold shrink-0"
                    >
                      <UserPlus className="w-4 h-4" />
                      邀请
                    </Button>
                  </div>
                  {error && (
                    <Alert status="danger">
                      <Alert.Indicator />
                      <Alert.Content>
                        <Alert.Description>{error}</Alert.Description>
                      </Alert.Content>
                    </Alert>
                  )}
                </form>
              )}

              <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl overflow-hidden max-h-72 overflow-y-auto">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="px-4 py-3 flex items-center justify-between gap-3 bg-white"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar size="sm" className="shrink-0">
                        <Avatar.Fallback
                          className="text-white text-xs font-bold"
                          style={{ backgroundColor: m.user.avatarColor }}
                        >
                          {m.user.name.slice(0, 1).toUpperCase()}
                        </Avatar.Fallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-zinc-900 truncate">
                          {m.user.name}
                        </div>
                        <div className="text-xs text-zinc-500 truncate">
                          {m.user.email}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {m.role === "OWNER" ? (
                        <Chip size="sm" color="warning" variant="soft">
                          <Chip.Label>创建者</Chip.Label>
                        </Chip>
                      ) : isOwner ? (
                        <>
                          <select
                            value={m.role}
                            onChange={(e) =>
                              handleRoleChange(
                                m.id,
                                e.target.value as "EDITOR" | "VIEWER"
                              )
                            }
                            className="px-2 py-1 rounded-lg border border-zinc-200 text-xs bg-zinc-50"
                          >
                            <option value="EDITOR">可编辑</option>
                            <option value="VIEWER">仅查看</option>
                          </select>
                          <Button
                            size="sm"
                            variant="danger-soft"
                            isIconOnly
                            aria-label="移除成员"
                            onPress={() => handleRemove(m.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </>
                      ) : (
                        <Chip size="sm" color="default" variant="soft">
                          <Chip.Label>
                            {m.role === "EDITOR" ? "可编辑" : "仅查看"}
                          </Chip.Label>
                        </Chip>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
