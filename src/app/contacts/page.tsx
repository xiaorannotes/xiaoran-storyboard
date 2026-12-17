import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppSidebar } from "@/components/AppSidebar";
import { ContactsClient } from "@/components/ContactsClient";

export default async function ContactsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex bg-[#F9FAFB]">
      <AppSidebar user={user} />
      <main className="flex-1 min-w-0 flex">
        <ContactsClient currentUser={user} />
      </main>
    </div>
  );
}
