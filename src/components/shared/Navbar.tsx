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
      <div className="max-w-7xl mx-auto glass-panel rounded-full px-4 sm:px-6 min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 group shrink-0"
        >
          <span className="w-9 h-9 rounded-full glass-btn-primary flex items-center justify-center text-sm font-bold shadow-md">
            RL
          </span>
          <span className="text-xl sm:text-2xl font-bold tracking-tight bg-linear-to-r from-violet-700 via-indigo-600 to-teal-600 bg-clip-text text-transparent group-hover:opacity-85 transition-opacity">
            ReLife Market
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm font-medium">
          <Link
            href="/products"
            className="glass-pill px-4 py-2 rounded-full text-slate-700 hover:text-violet-700 hover:bg-white/80 transition-all"
          >
            ค้นหาสินค้า
          </Link>

          <Link
            href="/products/create"
            className="glass-btn-primary px-4 sm:px-5 py-2 rounded-full font-semibold flex items-center gap-1.5"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M12 4v16m8-8H4"
              />
            </svg>
            ลงขายสินค้า
          </Link>

          {user ? (
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 sm:ml-1 sm:pl-3 sm:border-l border-white/70">
              <Link
                href="/my-listings"
                className="px-3.5 py-2 rounded-full text-slate-700 hover:text-violet-700 hover:bg-white/65 transition-all"
              >
                ประกาศของฉัน
              </Link>

              <ChatNotifier userId={user.id} />

              {isAdmin && (
                <Link
                  href="/dashboard"
                  className="glass-btn-secondary px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold"
                >
                  🛡️ แอดมิน
                </Link>
              )}

              <Link
                href="/profile"
                className="glass-btn-soft flex items-center gap-2 px-3.5 py-1.5 rounded-full text-slate-800 font-medium"
              >
                <span className="w-6 h-6 rounded-full bg-linear-to-br from-violet-500 to-teal-400 text-white text-xs flex items-center justify-center font-bold">
                  {(user.user_metadata?.full_name || "U")
                    .charAt(0)
                    .toUpperCase()}
                </span>
                <span className="max-w-28 truncate">
                  {user.user_metadata?.full_name || "บัญชีของฉัน"}
                </span>
              </Link>

              <form action={logout}>
                <button
                  type="submit"
                  className="text-slate-500 hover:text-rose-600 transition-colors text-xs sm:text-sm font-medium px-3 py-1.5 rounded-full hover:bg-rose-50/80"
                >
                  ออกจากระบบ
                </button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-2 sm:ml-1 sm:pl-3 sm:border-l border-white/70">
              <Link
                href="/login"
                className="glass-btn-soft px-4 py-2 rounded-full text-slate-700 font-medium"
              >
                เข้าสู่ระบบ
              </Link>
              <Link
                href="/register"
                className="glass-btn-secondary px-4 sm:px-5 py-2 rounded-full font-semibold"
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
