import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateAgentRequest } from "@/lib/auth";

export async function GET(request: Request) {
  const user = await authenticateAgentRequest(request);
  if (!user) {
    return NextResponse.json({ error: "未授权：请提供有效的 API Key" }, { status: 401 });
  }

  const memberships = await prisma.projectMember.findMany({
    where: { userId: user.id },
    include: {
      project: {
        include: {
          _count: { select: { shots: true } },
        },
      },
    },
    orderBy: { project: { updatedAt: "desc" } },
  });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const projects = memberships.map((m) => ({
    id: m.project.id,
    title: m.project.title,
    description: m.project.description,
    aspectRatio: m.project.aspectRatio,
    targetModel: m.project.targetModel,
    sourceType: m.project.sourceType,
    shotCount: m.project._count.shots,
    role: m.role,
    projectUrl: `${baseUrl}/projects/${m.project.id}`,
    updatedAt: m.project.updatedAt.toISOString(),
  }));

  return NextResponse.json({ projects });
}
