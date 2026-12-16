import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

export async function proxy(request: NextRequest) {
  // ข้ามการทำงานถ้าเป็น path ภายในของ Next.js เช่น _next, _next/webpack-hmr
  if (request.nextUrl.pathname.startsWith("/_next")) {
    return NextResponse.next();
  }

  // 1. สร้าง Response ออบเจกต์พื้นฐาน
  let supabaseResponse = NextResponse.next({
    request,
  });

  // 2. สร้าง Supabase Server Client สำหรับใช้งานบน Proxy (Next.js 16)
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // 3. ดึงข้อมูล User Session ปัจจุบัน (และ Refresh Token ใน background)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  // 4. กำหนดกลุ่ม URL (Route Definitions)
  const isAuthRoute = path.startsWith("/login") || path.startsWith("/register");

  // กลุ่ม URL ที่ต้องเข้าสู่ระบบ
  const isProtectedRoute =
    path.startsWith("/products/create") ||
    path.startsWith("/products/edit") ||
    path.startsWith("/chat") ||
    path.startsWith("/profile") ||
    path.startsWith("/my-listings");

  // กลุ่ม URL สำหรับผู้ดูแลระบบ
  const isAdminRoute =
    path.startsWith("/dashboard") ||
    path.startsWith("/users") ||
    path.startsWith("/locations");

  // Helper ฟังก์ชันสำหรับสร้าง Redirect พร้อมแนบ Cookie ล่าสุดและ options ครบถ้วน
  const createRedirectResponse = (
    urlPath: string,
    extraParams?: Record<string, string>
  ) => {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = urlPath;
    redirectUrl.search = "";
    if (extraParams) {
      Object.entries(extraParams).forEach(([k, v]) => {
        redirectUrl.searchParams.set(k, v);
      });
    }
    const redirectResponse = NextResponse.redirect(redirectUrl);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  };

  // 5. ถ้ายังไม่ล็อกอิน แต่พยายามเข้าหน้า Protected หรือ Admin ให้เด้งไปหน้า Login
  if (!user && (isProtectedRoute || isAdminRoute)) {
    return createRedirectResponse("/login", { redirectedFrom: path });
  }

  // 6. ตรวจสอบสถานะ Banned และสิทธิ์ Admin สำหรับผู้ใช้ที่ล็อกอินอยู่
  if (user && (isProtectedRoute || isAdminRoute || (isAuthRoute && request.method === "GET"))) {
    try {
      const adminSupabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        {
          auth: {
            autoRefreshToken: false,
            persistSession: false,
          },
        }
      );

      const { data: dbUser, error } = await adminSupabase
        .from("users_tb")
        .select("role, status")
        .eq("userId", user.id)
        .maybeSingle();

      if (error) {
        console.error("User role/status check error:", error);
      }

      // หากบัญชีถูกระงับ ให้ Sign out และเด้งไปหน้า Login พร้อมข้อความแจ้งเตือน
      if (dbUser?.status === "Banned") {
        await supabase.auth.signOut();
        return createRedirectResponse("/login", {
          error: "บัญชีของคุณถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ",
        });
      }

      // ถ้าล็อกอินแล้ว (และไม่ถูกแบน) แต่เข้าหน้า Login หรือ Register ให้กลับหน้าหลัก
      if (isAuthRoute) {
        return createRedirectResponse("/");
      }

      // ถ้าเข้าหน้า Admin แต่ไม่ใช่ role admin ให้กลับหน้าหลัก
      if (isAdminRoute && dbUser?.role !== "admin") {
        return createRedirectResponse("/");
      }
    } catch (proxyErr) {
      console.error("Proxy user check exception:", proxyErr);
      if (isAdminRoute) {
        return createRedirectResponse("/");
      }
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
