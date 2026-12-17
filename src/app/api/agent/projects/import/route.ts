import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authenticateAgentRequest } from "@/lib/auth";
import { canEdit, getProjectRole } from "@/lib/permissions";
import { resolveAgentImageInput } from "@/lib/storage";

const agentShotSchema = z.object({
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

const importPackageSchema = z.object({
  projectId: z.string().optional(),
  mode: z.enum(["replace", "append"]).optional().default("replace"),
  title: z.string().trim().min(1, "缺少项目标题 title").max(120),
  description: z.string().max(2000).optional().default(""),
  aspectRatio: z.string().max(20).optional().default("9:16"),
  targetModel: z.string().max(60).optional().default("muse"),
  sourceVideoUrl: z.string().max(500).optional().default(""),
  sourceVideoTitle: z.string().max(200).optional().default(""),
  analysisSummary: z.string().optional().default(""),
  recreationScript: z.string().optional().default(""),
  coverImageUrl: z.string().optional(),
  coverImageBase64: z.string().optional(),
  shots: z.array(agentShotSchema).optional().default([]),
});

export async function POST(request: Request) {
  const user = await authenticateAgentRequest(request);
  if (!user) {
    return NextResponse.json(
      { error: "未授权：请提供有效的 Authorization: Bearer xr_sk_... 密钥" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = importPackageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "数据格式校验失败",
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const resolvedCover = await resolveAgentImageInput(
      data.coverImageBase64 || data.coverImageUrl
    );

    // Resolve all shot images first
    const resolvedShots = await Promise.all(
      data.shots.map(async (shot, idx) => {
        const imageUrl = await resolveAgentImageInput(
          shot.imageBase64 || shot.imageUrl
        );
        return {
          shotNumber: shot.shotNumber || String(idx + 1),
          imageUrl,
          imageType: shot.imageType || "FRAME",
          shotSize: shot.shotSize || "",
          cameraMove: shot.cameraMove || "",
          durationSec: shot.durationSec ?? 3,
          visualContent: shot.visualContent || "",
          audioContent: shot.audioContent || "",
          notes: shot.notes || "",
          sourceTimecode: shot.sourceTimecode || "",
          sourceAnalysis: shot.sourceAnalysis || "",
          recreationNote: shot.recreationNote || "",
          musePrompt: shot.musePrompt || "",
        };
      })
    );

    const firstShotImg = resolvedShots.find((s) => s.imageUrl)?.imageUrl || "";
    const finalCover = resolvedCover || firstShotImg;

    let projectId = data.projectId;

    if (projectId) {
      const role = await getProjectRole(projectId, user.id);
      if (!canEdit(role)) {
        return NextResponse.json(
          { error: "无权写入该 projectId 对应的项目" },
          { status: 403 }
        );
      }

      await prisma.project.update({
        where: { id: projectId },
        data: {
          title: data.title,
          description: data.description,
          aspectRatio: data.aspectRatio,
          targetModel: data.targetModel,
          sourceType: "AGENT",
          sourceVideoUrl: data.sourceVideoUrl,
          sourceVideoTitle: data.sourceVideoTitle,
          analysisSummary: data.analysisSummary,
          recreationScript: data.recreationScript,
          ...(finalCover ? { coverImageUrl: finalCover } : {}),
        },
      });

      if (data.mode === "replace") {
        await prisma.shot.deleteMany({ where: { projectId } });
      }

      const startIndex =
        data.mode === "append"
          ? await prisma.shot.count({ where: { projectId } })
          : 0;

      for (let i = 0; i < resolvedShots.length; i++) {
        const s = resolvedShots[i];
        await prisma.shot.create({
          data: {
            projectId,
            orderIndex: startIndex + i,
            shotNumber: s.shotNumber || String(startIndex + i + 1),
            imageUrl: s.imageUrl,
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
      }
    } else {
      const created = await prisma.project.create({
        data: {
          title: data.title,
          description: data.description,
          aspectRatio: data.aspectRatio,
          targetModel: data.targetModel,
          sourceType: "AGENT",
          sourceVideoUrl: data.sourceVideoUrl,
          sourceVideoTitle: data.sourceVideoTitle,
          analysisSummary: data.analysisSummary,
          recreationScript: data.recreationScript,
          coverImageUrl: finalCover,
          ownerId: user.id,
          members: {
            create: {
              userId: user.id,
              role: "OWNER",
            },
          },
          shots: {
            create: resolvedShots.map((s, idx) => ({
              orderIndex: idx,
              shotNumber: s.shotNumber || String(idx + 1),
              imageUrl: s.imageUrl,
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
            })),
          },
        },
      });
      projectId = created.id;
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        shots: { orderBy: { orderIndex: "asc" } },
      },
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    return NextResponse.json(
      {
        ok: true,
        projectId,
        projectUrl: `${baseUrl}/projects/${projectId}`,
        shotCount: project?.shots.length ?? 0,
        project,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Agent import error:", err);
    return NextResponse.json({ error: "导入分镜包失败" }, { status: 500 });
  }
}
