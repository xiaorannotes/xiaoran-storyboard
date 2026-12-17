import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { canEdit, getProjectRole } from "@/lib/permissions";

const createShotsSchema = z.object({
  count: z.number().int().min(1).max(20).optional().default(1),
});

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

const batchDeleteSchema = z.object({
  shotIds: z.array(z.string().min(1)).min(1),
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
  if (!canEdit(role)) {
    return NextResponse.json({ error: "没有编辑权限" }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = createShotsSchema.safeParse(body);
    const count = parsed.success ? parsed.data.count : 1;

    const existingCount = await prisma.shot.count({ where: { projectId } });
    const createdShots = [];

    for (let i = 0; i < count; i++) {
      const idx = existingCount + i;
      const shot = await prisma.shot.create({
        data: {
          projectId,
          orderIndex: idx,
          shotNumber: String(idx + 1),
          shotSize: "中景",
          cameraMove: "固定",
          durationSec: 3,
        },
      });
      createdShots.push(shot);
    }

    await prisma.project.update({
      where: { id: projectId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ shots: createdShots }, { status: 201 });
  } catch (err) {
    console.error("Create shots error:", err);
    return NextResponse.json({ error: "新建镜头失败" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id: projectId } = await context.params;
  const role = await getProjectRole(projectId, user.id);
  if (!canEdit(role)) {
    return NextResponse.json({ error: "没有编辑权限" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 });
    }

    await prisma.$transaction(
      parsed.data.orderedIds.map((shotId, index) =>
        prisma.shot.updateMany({
          where: { id: shotId, projectId },
          data: {
            orderIndex: index,
            shotNumber: String(index + 1),
          },
        })
      )
    );

    const shots = await prisma.shot.findMany({
      where: { projectId },
      orderBy: { orderIndex: "asc" },
    });

    await prisma.project.update({
      where: { id: projectId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ shots });
  } catch (err) {
    console.error("Reorder shots error:", err);
    return NextResponse.json({ error: "排序失败" }, { status: 500 });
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
  if (!canEdit(role)) {
    return NextResponse.json({ error: "没有编辑权限" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = batchDeleteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 });
    }

    await prisma.shot.deleteMany({
      where: {
        projectId,
        id: { in: parsed.data.shotIds },
      },
    });

    // Re-index remaining shots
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

    const refreshed = await prisma.shot.findMany({
      where: { projectId },
      orderBy: { orderIndex: "asc" },
    });

    return NextResponse.json({ shots: refreshed });
  } catch (err) {
    console.error("Batch delete shots error:", err);
    return NextResponse.json({ error: "批量删除失败" }, { status: 500 });
  }
}
