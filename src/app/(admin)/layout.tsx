import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import AdminNav from "./AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirectedFrom=/dashboard");
  }

  // ตรวจสอบสิทธิ์ Admin บน Server (ใช้ Service Role หากมี เพื่อไม่ติด RLS)
  let isAdmin = false;
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    const adminSupabase = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
    const { data: dbUser } = await adminSupabase
      .from("users_tb")
      .select("role")
      .eq("userId", user.id)
      .maybeSingle();
    isAdmin = dbUser?.role === "admin";
  } else {
    const { data: dbUser } = await supabase
      .from("users_tb")
      .select("role")
      .eq("userId", user.id)
      .maybeSingle();
    isAdmin = dbUser?.role === "admin";
  }

  if (!isAdmin) {
    redirect("/");
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="brutal-card-blue rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-block brutal-pill-yellow rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
            ADMIN PANEL
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            ระบบผู้ดูแล ReLife Market
          </h2>
        </div>
        <AdminNav />
      </div>

      <div>{children}</div>
    </div>
  );
}
