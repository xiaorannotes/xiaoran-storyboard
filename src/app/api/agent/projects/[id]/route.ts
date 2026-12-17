import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateAgentRequest } from "@/lib/auth";
import { getProjectRole } from "@/lib/permissions";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await authenticateAgentRequest(request);
  if (!user) {
    return NextResponse.json({ error: "未授权：请提供有效的 API Key" }, { status: 401 });
  }

  const { id } = await context.params;
  const role = await getProjectRole(id, user.id);
  if (!role) {
    return NextResponse.json({ error: "无权访问该项目" }, { status: 403 });
  }

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      shots: { orderBy: { orderIndex: "asc" } },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "项目不存在" }, { status: 404 });
  }

  return NextResponse.json({ project });
}
