import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const createProjectSchema = z.object({
  title: z.string().trim().min(1, "请输入项目名称").max(120),
  description: z.string().max(1000).optional().default(""),
  aspectRatio: z.string().max(20).optional().default("9:16"),
  targetModel: z.string().max(60).optional().default("muse"),
  sourceVideoUrl: z.string().max(500).optional().default(""),
  sourceVideoTitle: z.string().max(200).optional().default(""),
});

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const filter = searchParams.get("filter") || "ALL"; // ALL | MINE | SHARED | AGENT

  const isSuperAdmin = user.systemRole === "SUPER_ADMIN";

  const rawProjects = isSuperAdmin
    ? await prisma.project.findMany({
        include: {
          shots: {
            select: { id: true, durationSec: true, imageUrl: true, orderIndex: true },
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
        orderBy: { updatedAt: "desc" },
      })
    : (
        await prisma.projectMember.findMany({
          where: { userId: user.id },
          include: {
            project: {
              include: {
                shots: {
                  select: { id: true, durationSec: true, imageUrl: true, orderIndex: true },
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
            },
          },
          orderBy: { project: { updatedAt: "desc" } },
        })
      ).map((m) => m.project);

  let projects = rawProjects.map((p) => {
    const totalDurationSec = p.shots.reduce((acc, s) => acc + (s.durationSec || 0), 0);
    const firstImg = p.coverImageUrl || p.shots.find((s) => s.imageUrl)?.imageUrl || "";
    const myMembership = p.members.find((mem) => mem.userId === user.id);
    const role = (isSuperAdmin
      ? "OWNER"
      : myMembership?.role || "VIEWER") as "OWNER" | "EDITOR" | "VIEWER";
    return {
      id: p.id,
      title: p.title,
      description: p.description,
      aspectRatio: p.aspectRatio,
      targetModel: p.targetModel,
      sourceType: p.sourceType as "MANUAL" | "AGENT",
      sourceVideoUrl: p.sourceVideoUrl,
      sourceVideoTitle: p.sourceVideoTitle,
      coverImageUrl: firstImg,
      ownerId: p.ownerId,
      role,
      shotCount: p.shots.length,
      totalDurationSec: Math.round(totalDurationSec * 10) / 10,
      members: p.members.map((mem) => ({
        id: mem.id,
        role: mem.role,
        user: mem.user,
        createdAt: mem.createdAt.toISOString(),
      })),
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    };
  });

  if (filter === "MINE") {
    projects = projects.filter((p) => p.ownerId === user.id);
  } else if (filter === "SHARED") {
    projects = projects.filter((p) => p.ownerId !== user.id);
  } else if (filter === "AGENT") {
    projects = projects.filter((p) => p.sourceType === "AGENT");
  }

  if (q) {
    const lower = q.toLowerCase();
    projects = projects.filter(
      (p) =>
        p.title.toLowerCase().includes(lower) ||
        p.description.toLowerCase().includes(lower) ||
        p.sourceVideoTitle.toLowerCase().includes(lower)
    );
  }

  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "参数校验失败" },
        { status: 400 }
      );
    }

    const project = await prisma.project.create({
      data: {
        ...parsed.data,
        ownerId: user.id,
        sourceType: "MANUAL",
        members: {
          create: {
            userId: user.id,
            role: "OWNER",
          },
        },
        shots: {
          create: [
            {
              orderIndex: 0,
              shotNumber: "1",
              shotSize: "中景",
              cameraMove: "固定",
              durationSec: 3,
              visualContent: "",
              audioContent: "",
            },
          ],
        },
      },
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    console.error("Create project error:", err);
    return NextResponse.json({ error: "创建项目失败" }, { status: 500 });
  }
}
