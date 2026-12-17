import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const updateRoleSchema = z.object({
  userId: z.string().min(1),
  systemRole: z.enum(["SUPER_ADMIN", "USER"]),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      email: true,
      name: true,
      avatarColor: true,
      systemRole: true,
      createdAt: true,
      _count: {
        select: { ownedProjects: true, memberships: true },
      },
    },
  });

  return NextResponse.json({
    users: users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      avatarColor: u.avatarColor,
      systemRole: u.systemRole,
      projectCount: u._count.memberships,
      createdAt: u.createdAt.toISOString(),
    })),
    isSuperAdmin: user.systemRole === "SUPER_ADMIN",
  });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.systemRole !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "仅超级管理员可修改用户角色" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = updateRoleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "参数错误" }, { status: 400 });
  }

  if (parsed.data.userId === user.id && parsed.data.systemRole !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "不能取消自己的超级管理员权限" }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: parsed.data.userId },
    data: { systemRole: parsed.data.systemRole },
    select: { id: true, email: true, name: true, avatarColor: true, systemRole: true },
  });

  return NextResponse.json({ user: updated });
}
