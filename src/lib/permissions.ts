import { prisma } from "./prisma";

export type MemberRole = "OWNER" | "EDITOR" | "VIEWER";

export async function getProjectRole(
  projectId: string,
  userId: string
): Promise<MemberRole | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { systemRole: true },
  });
  if (user?.systemRole === "SUPER_ADMIN") {
    return "OWNER";
  }

  const membership = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: { projectId, userId },
    },
    select: { role: true },
  });
  if (membership) {
    return membership.role as MemberRole;
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { ownerId: true },
  });
  if (project?.ownerId === userId) {
    return "OWNER";
  }

  return null;
}

export function canEdit(role: MemberRole | null): boolean {
  return role === "OWNER" || role === "EDITOR";
}

export function canManageMembers(role: MemberRole | null): boolean {
  return role === "OWNER";
}
