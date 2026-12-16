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
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="glass-panel rounded-4xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="glass-pill inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-700 px-3 py-1 rounded-full mb-2">
            ✦ Admin Panel
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            ระบบจัดการหลังบ้าน ReLife Market
          </h2>
        </div>
        <AdminNav />
      </div>

      <div>{children}</div>
    </div>
  );
}
