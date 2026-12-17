import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authenticateAgentRequest } from "@/lib/auth";
import { canEdit, getProjectRole } from "@/lib/permissions";
import { resolveAgentImageInput } from "@/lib/storage";

const shotItemSchema = z.object({
  shotNumber: z.string().max(20).optional(),
  imageUrl: z.string().optional(),
  imageBase64: z.string().optional(),
  imageType: z.enum(["FRAME", "CHARACTER", "STYLE", "GENERATED"]).optional().default("FRAME"),
  shotSize: z.string().max(40).optional().default(""),
  cameraMove: z.string().max(40).optional().default(""),
  durationSec: z.number().min(0).max(3600).optional().default(3),
  visualContent: z.string().optional().default(""),
  audioContent: z.string().optional().default(""),
  notes: z.string().optional().default(""),
  sourceTimecode: z.string().max(60).optional().default(""),
  sourceAnalysis: z.string().optional().default(""),
  recreationNote: z.string().optional().default(""),
  musePrompt: z.string().optional().default(""),
});

const appendShotsSchema = z.object({
  shots: z.array(shotItemSchema).min(1, "至少需要传入一个镜头"),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await authenticateAgentRequest(request);
  if (!user) {
    return NextResponse.json({ error: "未授权：请提供有效的 API Key" }, { status: 401 });
  }

  const { id: projectId } = await context.params;
  const role = await getProjectRole(projectId, user.id);
  if (!canEdit(role)) {
    return NextResponse.json({ error: "无权向该项目写入分镜" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = appendShotsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "参数错误", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const startIndex = await prisma.shot.count({ where: { projectId } });
    const created = [];

    for (let i = 0; i < parsed.data.shots.length; i++) {
      const s = parsed.data.shots[i];
      const imageUrl = await resolveAgentImageInput(s.imageBase64 || s.imageUrl);
      const shot = await prisma.shot.create({
        data: {
          projectId,
          orderIndex: startIndex + i,
          shotNumber: s.shotNumber || String(startIndex + i + 1),
          imageUrl,
          imageType: s.imageType,
          shotSize: s.shotSize,
          cameraMove: s.cameraMove,
          durationSec: s.durationSec,
          visualContent: s.visualContent,
          audioContent: s.audioContent,
          notes: s.notes,
          sourceTimecode: s.sourceTimecode,
          sourceAnalysis: s.sourceAnalysis,
          recreationNote: s.recreationNote,
          musePrompt: s.musePrompt,
        },
      });
      created.push(shot);
    }

    await prisma.project.update({
      where: { id: projectId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ ok: true, shots: created }, { status: 201 });
  } catch (err) {
    console.error("Agent append shots error:", err);
    return NextResponse.json({ error: "追加镜头失败" }, { status: 500 });
  }
}
