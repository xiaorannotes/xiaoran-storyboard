import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ProjectWorkspace } from "@/components/ProjectWorkspace";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAFB]">
      <ProjectWorkspace projectId={id} currentUser={user} />
    </div>
  );
}
