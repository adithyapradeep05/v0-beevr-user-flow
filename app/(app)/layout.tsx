import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppSidebar } from "@/components/app-sidebar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Get user profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, last_name")
    .eq("id", user.id)
    .single();

  const userProfile = {
    id: user.id,
    email: user.email || "",
    firstName: profile?.first_name || user.user_metadata?.first_name || null,
    lastName: profile?.last_name || user.user_metadata?.last_name || null,
  };

  return <AppSidebar user={userProfile}>{children}</AppSidebar>;
}
