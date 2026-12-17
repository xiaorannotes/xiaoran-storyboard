import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { canEdit, getProjectRole } from "@/lib/permissions";

const updateShotSchema = z.object({
  shotNumber: z.string().max(20).optional(),
  imageUrl: z.string().max(1000).optional(),
  imageType: z.string().max(30).optional(),
  shotSize: z.string().max(40).optional(),
  cameraMove: z.string().max(40).optional(),
  durationSec: z.number().min(0).max(3600).optional(),
  visualContent: z.string().optional(),
  audioContent: z.string().optional(),
  notes: z.string().optional(),
  sourceTimecode: z.string().max(60).optional(),
  sourceAnalysis: z.string().optional(),
  recreationNote: z.string().optional(),
  musePrompt: z.string().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; shotId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id: projectId, shotId } = await context.params;
  const role = await getProjectRole(projectId, user.id);
  if (!canEdit(role)) {
    return NextResponse.json({ error: "没有编辑权限" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = updateShotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "参数错误" },
        { status: 400 }
      );
    }

    const existing = await prisma.shot.findFirst({
      where: { id: shotId, projectId },
    });
    if (!existing) {
      return NextResponse.json({ error: "镜头不存在" }, { status: 404 });
    }

    const updated = await prisma.shot.update({
      where: { id: shotId },
      data: parsed.data,
    });

    await prisma.project.update({
      where: { id: projectId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ shot: updated });
  } catch (err) {
    console.error("Update shot error:", err);
    return NextResponse.json({ error: "更新镜头失败" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; shotId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id: projectId, shotId } = await context.params;
  const role = await getProjectRole(projectId, user.id);
  if (!canEdit(role)) {
    return NextResponse.json({ error: "没有编辑权限" }, { status: 403 });
  }

  await prisma.shot.deleteMany({ where: { id: shotId, projectId } });

  const remaining = await prisma.shot.findMany({
    where: { projectId },
    orderBy: { orderIndex: "asc" },
  });
  await prisma.$transaction(
    remaining.map((s, index) =>
      prisma.shot.update({
        where: { id: s.id },
        data: { orderIndex: index, shotNumber: String(index + 1) },
      })
    )
  );

  return NextResponse.json({ ok: true });
}
