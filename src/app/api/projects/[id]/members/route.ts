import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { canManageMembers, getProjectRole } from "@/lib/permissions";

const inviteSchema = z.object({
  email: z.string().email("请输入有效的成员邮箱"),
  role: z.enum(["EDITOR", "VIEWER"]).default("EDITOR"),
});

const updateMemberSchema = z.object({
  memberId: z.string().min(1),
  role: z.enum(["EDITOR", "VIEWER"]),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id: projectId } = await context.params;
  const role = await getProjectRole(projectId, user.id);
  if (!canManageMembers(role)) {
    return NextResponse.json({ error: "只有项目创建者可以邀请成员" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = inviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "参数错误" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const targetUser = await prisma.user.findUnique({ where: { email } });
    if (!targetUser) {
      return NextResponse.json(
        { error: "未找到该邮箱对应的注册用户，请让对方先注册小染分镜账号" },
        { status: 404 }
      );
    }

    const existing = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: targetUser.id } },
    });
    if (existing) {
      return NextResponse.json({ error: "该用户已在项目中" }, { status: 409 });
    }

    const member = await prisma.projectMember.create({
      data: {
        projectId,
        userId: targetUser.id,
        role: parsed.data.role,
      },
      include: {
        user: { select: { id: true, email: true, name: true, avatarColor: true } },
      },
    });

    return NextResponse.json(
      {
        member: {
          id: member.id,
          role: member.role,
          user: member.user,
          createdAt: member.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Invite member error:", err);
    return NextResponse.json({ error: "邀请失败" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id: projectId } = await context.params;
  const role = await getProjectRole(projectId, user.id);
  if (!canManageMembers(role)) {
    return NextResponse.json({ error: "只有项目创建者可以调整权限" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = updateMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 });
    }

    const member = await prisma.projectMember.findFirst({
      where: { id: parsed.data.memberId, projectId },
    });
    if (!member || member.role === "OWNER") {
      return NextResponse.json({ error: "不能修改创建者权限" }, { status: 400 });
    }

    const updated = await prisma.projectMember.update({
      where: { id: member.id },
      data: { role: parsed.data.role },
      include: {
        user: { select: { id: true, email: true, name: true, avatarColor: true } },
      },
    });

    return NextResponse.json({
      member: {
        id: updated.id,
        role: updated.role,
        user: updated.user,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("Update member error:", err);
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id: projectId } = await context.params;
  const role = await getProjectRole(projectId, user.id);
  if (!canManageMembers(role)) {
    return NextResponse.json({ error: "只有项目创建者可以移除成员" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const memberId = searchParams.get("memberId");
  if (!memberId) {
    return NextResponse.json({ error: "缺少 memberId" }, { status: 400 });
  }

  const member = await prisma.projectMember.findFirst({
    where: { id: memberId, projectId },
  });
  if (!member || member.role === "OWNER") {
    return NextResponse.json({ error: "不能移除项目创建者" }, { status: 400 });
  }

  await prisma.projectMember.delete({ where: { id: member.id } });
  return NextResponse.json({ ok: true });
}
