import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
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
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const rawNext = searchParams.get("next");
  const next = getSafeNextPath(
    rawNext || (type === "recovery" ? "/reset-password" : "/")
  );

  const supabase = await createClient();
  let user = null;

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error("OAuth / PKCE Callback Error:", error.message);
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(error.message)}`
      );
    }
    user = data.user;
  } else if (tokenHash && type) {
    // รองรับลิงก์ยืนยันอีเมลแบบ Email OTP / token_hash ด้วย
    const { data, error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (error) {
      console.error("Email OTP Verify Error:", error.message);
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(error.message)}`
      );
    }
    user = data.user;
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
            isVerified: user.email_confirmed_at != null,
          },
        ]);

        if (dbError) {
          console.error(
            "Database sync error for Auth Callback:",
            dbError.message
          );
        }
      }
    } catch (syncErr) {
      console.error("Auth callback user sync error:", syncErr);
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

  return NextResponse.redirect(
    `${origin}/login?error=${encodeURIComponent("ไม่สามารถยืนยันตัวตนได้ กรุณาลองใหม่อีกครั้ง")}`
  );
}
