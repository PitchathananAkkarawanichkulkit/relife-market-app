import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/";
  }
  return rawNext;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = getSafeNextPath(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error("OAuth Callback Error:", error.message);
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(error.message)}`
      );
    }

    if (user) {
      // ซิงค์ข้อมูลผู้ใช้ลง users_tb และตรวจสอบสถานะ Banned ด้วย Admin Client
      try {
        const adminClient = createAdminClient();
        const { data: existingUser } = await adminClient
          .from("users_tb")
          .select("userId, status")
          .eq("userId", user.id)
          .maybeSingle();

        if (existingUser?.status === "Banned") {
          await supabase.auth.signOut();
          return NextResponse.redirect(
            `${origin}/login?error=${encodeURIComponent(
              "บัญชีของคุณถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ"
            )}`
          );
        }

        if (!existingUser) {
          const { error: dbError } = await adminClient.from("users_tb").insert([
            {
              userId: user.id,
              userName:
                user.user_metadata?.full_name ||
                user.email?.split("@")[0] ||
                "User",
              userEmail: user.email || "",
              userPassword: "managed_by_supabase_oauth",
            },
          ]);

          if (dbError) {
            console.error(
              "Database sync error for Google Login:",
              dbError.message
            );
          }
        }
      } catch (syncErr) {
        console.error("OAuth user sync error:", syncErr);
      }

      const forwardedHost = request.headers.get("x-forwarded-host");
      const isLocalEnv = process.env.NODE_ENV === "development";

      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      } else {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  return NextResponse.redirect(
    `${origin}/login?error=${encodeURIComponent("Could not authenticate with Google")}`
  );
}
