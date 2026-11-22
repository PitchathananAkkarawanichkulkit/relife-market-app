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

  // ตรวจสอบสิทธิ์ Admin เพื่อซ่อน/แสดงลิงก์แอดมินเฉพาะผู้ที่มีสิทธิ์จริง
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
    <header className="sticky top-0 z-50 bg-white/75 backdrop-blur-xl border-b border-slate-200/40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="text-2xl font-black bg-linear-to-r from-indigo-600 via-purple-600 to-blue-500 bg-clip-text text-transparent hover:opacity-80 transition-opacity shrink-0"
        >
          ReLife Market
        </Link>

        <nav className="flex flex-wrap items-center gap-3 sm:gap-5 text-sm font-medium">
          <Link
            href="/products"
            className="relative text-slate-600 hover:text-indigo-600 transition-colors group"
          >
            ค้นหาสินค้า
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 transition-all group-hover:w-full"></span>
          </Link>

          <Link
            href="/products/create"
            className="bg-linear-to-r from-indigo-500 to-purple-500 text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-full font-semibold flex items-center gap-1.5 shadow-[0_4px_14px_0_rgb(99,102,241,0.39)] hover:shadow-[0_6px_20px_rgba(99,102,241,0.23)] hover:-translate-y-0.5 transition-all"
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
            <div className="flex flex-wrap items-center gap-3 sm:gap-5 sm:ml-2 sm:pl-6 sm:border-l border-slate-200">
              <Link
                href="/my-listings"
                className="relative text-slate-600 hover:text-indigo-600 transition-colors group"
              >
                ประกาศของฉัน
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 transition-all group-hover:w-full"></span>
              </Link>
              <ChatNotifier userId={user.id} />

              {isAdmin && (
                <Link
                  href="/dashboard"
                  className="relative text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-full font-semibold transition-colors"
                >
                  🛡️ แอดมิน
                </Link>
              )}

              <Link
                href="/profile"
                className="flex items-center gap-2 text-slate-700 hover:text-indigo-600 transition-colors font-medium bg-slate-100/80 hover:bg-indigo-50 px-3 py-1.5 rounded-full"
              >
                <span className="text-lg">👤</span>{" "}
                {user.user_metadata?.full_name || "บัญชีของฉัน"}
              </Link>

              <form action={logout}>
                <button
                  type="submit"
                  className="text-slate-500 hover:text-red-500 transition-colors text-sm font-medium px-2 py-1 rounded-md hover:bg-red-50"
                >
                  ออกจากระบบ
                </button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-4 sm:ml-2 sm:pl-6 sm:border-l border-slate-200">
              <Link
                href="/login"
                className="text-slate-600 hover:text-indigo-600 font-medium transition-colors"
              >
                เข้าสู่ระบบ
              </Link>
              <Link
                href="/register"
                className="bg-slate-900 text-white px-5 py-2.5 rounded-full font-medium hover:bg-slate-800 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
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
