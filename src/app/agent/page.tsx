import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppSidebar } from "@/components/AppSidebar";
import { AgentCenterClient } from "@/components/AgentCenterClient";

export default async function AgentPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex bg-[#F9FAFB]">
      <AppSidebar user={user} />
      <main className="flex-1 min-w-0 max-w-[1260px] px-6 sm:px-10 py-7">
        <AgentCenterClient />
      </main>
    </div>
  );
}
