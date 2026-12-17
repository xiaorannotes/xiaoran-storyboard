import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { canEdit, canManageMembers, getProjectRole } from "@/lib/permissions";

const updateProjectSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  description: z.string().max(2000).optional(),
  aspectRatio: z.string().max(20).optional(),
  targetModel: z.string().max(60).optional(),
  sourceVideoUrl: z.string().max(500).optional(),
  sourceVideoTitle: z.string().max(200).optional(),
  analysisSummary: z.string().optional(),
  recreationScript: z.string().optional(),
  coverImageUrl: z.string().max(500).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await context.params;
  const role = await getProjectRole(id, user.id);
  if (!role) {
    return NextResponse.json({ error: "无权访问该项目或项目不存在" }, { status: 403 });
  }

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      shots: {
        orderBy: { orderIndex: "asc" },
      },
      members: {
        include: {
          user: {
            select: { id: true, email: true, name: true, avatarColor: true },
          },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "项目不存在" }, { status: 404 });
  }

  const totalDurationSec = project.shots.reduce(
    (acc, s) => acc + (s.durationSec || 0),
    0
  );

  return NextResponse.json({
    project: {
      id: project.id,
      title: project.title,
      description: project.description,
      aspectRatio: project.aspectRatio,
      targetModel: project.targetModel,
      sourceType: project.sourceType,
      sourceVideoUrl: project.sourceVideoUrl,
      sourceVideoTitle: project.sourceVideoTitle,
      analysisSummary: project.analysisSummary,
      recreationScript: project.recreationScript,
      coverImageUrl:
        project.coverImageUrl ||
        project.shots.find((s) => s.imageUrl)?.imageUrl ||
        "",
      ownerId: project.ownerId,
      role,
      shotCount: project.shots.length,
      totalDurationSec: Math.round(totalDurationSec * 10) / 10,
      shots: project.shots,
      members: project.members.map((m) => ({
        id: m.id,
        role: m.role,
        user: m.user,
        createdAt: m.createdAt.toISOString(),
      })),
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await context.params;
  const role = await getProjectRole(id, user.id);
  if (!canEdit(role)) {
    return NextResponse.json({ error: "没有编辑权限" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = updateProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "参数校验失败" },
        { status: 400 }
      );
    }

    const updated = await prisma.project.update({
      where: { id },
      data: parsed.data,
    });

    return NextResponse.json({ project: updated });
  } catch (err) {
    console.error("Update project error:", err);
    return NextResponse.json({ error: "更新项目失败" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await context.params;
  const role = await getProjectRole(id, user.id);
  if (!canManageMembers(role)) {
    return NextResponse.json({ error: "只有项目创建者可以删除项目" }, { status: 403 });
  }

  await prisma.project.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
