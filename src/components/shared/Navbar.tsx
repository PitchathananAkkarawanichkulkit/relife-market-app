import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { logout } from "@/app/(auth)/actions";
import ChatNotifier from "./ChatNotifier";

export default async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  if (user) {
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
  }

  return (
    <header className="sticky top-3 z-50 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto brutal-card rounded-full px-4 sm:px-6 min-h-15 py-2 flex flex-wrap items-center justify-between gap-3">
        {/* โลโก้วงกลมเหลือง RL + ชื่อแบรนด์ Gradient */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <span className="w-8 h-8 rounded-full bg-[#FFB800] border-2 border-[#0f172a] text-[#0f172a] text-xs font-extrabold flex items-center justify-center tracking-tight transition-transform group-hover:-rotate-6">
            RL
          </span>
          <span className="text-lg sm:text-xl font-extrabold tracking-tight text-brand-gradient">
            ReLife Market
          </span>
        </Link>

        {/* แถบเมนูสไตล์ Pop-Campus Brutalist */}
        <nav className="flex flex-wrap items-center gap-2 sm:gap-2.5 text-xs sm:text-sm font-bold">
          <Link
            href="/products"
            className="brutal-btn-sm brutal-btn-white px-3.5 py-1.5 rounded-full text-[#0057E7]"
          >
            ค้นหาสินค้า
          </Link>

          <Link
            href="/products/create"
            className="brutal-btn-sm brutal-btn-yellow px-4 py-1.5 rounded-full inline-flex items-center gap-1"
          >
            <span>+</span>
            <span>ลงขายสินค้า</span>
          </Link>

          {user ? (
            <>
              <Link
                href="/my-listings"
                className="px-2.5 py-1.5 rounded-full text-[#334155] hover:text-[#0f172a] transition-colors font-semibold"
              >
                ประกาศของฉัน
              </Link>

              <ChatNotifier userId={user.id} />

              {isAdmin && (
                <Link
                  href="/dashboard"
                  className="brutal-btn-sm brutal-btn-blue px-3 py-1 rounded-full text-xs"
                >
                  แอดมิน
                </Link>
              )}

              <Link
                href="/profile"
                className="brutal-btn-sm brutal-btn-white flex items-center gap-2 pl-1.5 pr-3.5 py-1 rounded-full text-[#0f172a]"
              >
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#6366f1] to-[#38bdf8] text-white text-xs flex items-center justify-center font-bold border border-[#0f172a]">
                  {(user.user_metadata?.full_name || "U")
                    .charAt(0)
                    .toUpperCase()}
                </span>
                <span className="max-w-24 truncate text-xs sm:text-sm font-bold">
                  {user.user_metadata?.full_name || "บัญชีของฉัน"}
                </span>
              </Link>

              <form action={logout}>
                <button
                  type="submit"
                  className="px-2 py-1.5 text-xs sm:text-sm font-semibold text-[#475569] hover:text-[#dc2626] transition-colors cursor-pointer"
                >
                  ออกจากระบบ
                </button>
              </form>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="brutal-btn-sm brutal-btn-white px-4 py-1.5 rounded-full"
              >
                เข้าสู่ระบบ
              </Link>
              <Link
                href="/register"
                className="brutal-btn-sm brutal-btn-blue px-4 py-1.5 rounded-full"
              >
                สมัครสมาชิก
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
