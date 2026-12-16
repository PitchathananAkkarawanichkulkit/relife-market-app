"use server";

import dns from "node:dns";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

dns.setDefaultResultOrder("ipv4first");

function getSafeRedirectPath(rawPath: FormDataEntryValue | null): string {
  if (typeof rawPath !== "string") return "/";
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/";
  return trimmed;
}

async function getOriginFromHeaders(): Promise<string> {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ||
    (host.includes("localhost") || host.startsWith("192.168.") ? "http" : "https");
  return `${proto}://${host}`;
}

function mapAuthErrorToThai(message: string): {
  text: string;
  needsEmailConfirmation?: boolean;
} {
  const lower = message.toLowerCase();

  if (lower.includes("email not confirmed")) {
    return {
      text: "บัญชีนี้ยังไม่ได้ยืนยันอีเมล กรุณาตรวจสอบกล่องจดหมาย (รวมถึง Spam/Junk) เพื่อกดลิงก์ยืนยันตัวตนก่อนเข้าสู่ระบบ",
      needsEmailConfirmation: true,
    };
  }
  if (lower.includes("invalid login credentials")) {
    return {
      text: "อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง",
    };
  }
  if (lower.includes("user already registered") || lower.includes("already been registered")) {
    return {
      text: "อีเมลนี้ถูกสมัครสมาชิกไว้แล้ว กรุณาเข้าสู่ระบบแทน",
    };
  }
  if (lower.includes("rate limit")) {
    return {
      text: "ทำรายการหรือส่งอีเมลยืนยันบ่อยเกินโควต้าของ Supabase ชั่วคราว กรุณารอสักครู่ หรือปิด Confirm Email ใน Supabase Dashboard (Authentication → Providers → Email) หรือเข้าสู่ระบบด้วย Google",
    };
  }
  if (lower.includes("same_password") || lower.includes("different from the old password")) {
    return {
      text: "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม กรุณาตั้งรหัสผ่านอื่น",
    };
  }
  if (lower.includes("password")) {
    return {
      text: `รหัสผ่านไม่ผ่านเงื่อนไข: ${message}`,
    };
  }
  if (lower.includes("email address") && lower.includes("invalid")) {
    return {
      text: "รูปแบบอีเมลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง",
    };
  }
  if (lower.includes("database error saving new user")) {
    return {
      text: "เกิดข้อผิดพลาดในฐานข้อมูลตอนสร้างบัญชีใหม่ (Trigger/users_tb) กรุณาตรวจสอบว่าได้รัน supabase/schema.sql ครบถ้วนแล้ว",
    };
  }
  if (lower.includes("invalid api key") || lower.includes("no api key")) {
    return {
      text: "ค่า NEXT_PUBLIC_SUPABASE_URL หรือ NEXT_PUBLIC_SUPABASE_ANON_KEY ใน .env.local ไม่ถูกต้อง",
    };
  }
  if (lower.includes("fetch failed")) {
    return {
      text: "ไม่สามารถเชื่อมต่อ Supabase ได้ในขณะนี้ (fetch failed) กรุณาตรวจสอบอินเทอร์เน็ตและ URL ใน .env.local",
    };
  }

  return { text: message };
}

// ฟังก์ชันสำหรับเข้าสู่ระบบ (Login)
export async function login(formData: FormData) {
  const email = (formData.get("email") as string)?.trim();
  const password = formData.get("password") as string;
  const redirectTo = getSafeRedirectPath(formData.get("redirectedFrom"));

  if (!email || !password) {
    return { error: "กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน" };
  }

  const supabase = await createClient();

  let authData;
  try {
    const res = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (res.error) {
      console.error("[Auth Login Error]:", res.error.message);
      const mapped = mapAuthErrorToThai(res.error.message);
      return {
        error: mapped.text,
        needsEmailConfirmation: mapped.needsEmailConfirmation ?? false,
        email,
      };
    }

    authData = res.data;
  } catch (err) {
    console.error("[Auth Login Exception]:", err);
    const msg = err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการเชื่อมต่อระบบ";
    return { error: mapAuthErrorToThai(msg).text };
  }

  // ตรวจสอบว่าบัญชีถูกระงับ (Banned) หรือไม่ และซิงค์ข้อมูลเข้า users_tb หากยังไม่มี
  if (authData.user) {
    try {
      const adminClient = createAdminClient();
      const { data: dbUser } = await adminClient
        .from("users_tb")
        .select("userId, status")
        .eq("userId", authData.user.id)
        .maybeSingle();

      if (dbUser?.status === "Banned") {
        await supabase.auth.signOut();
        return {
          error: "บัญชีของคุณถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ",
        };
      }

      if (!dbUser) {
        await adminClient.from("users_tb").upsert(
          [
            {
              userId: authData.user.id,
              userName:
                authData.user.user_metadata?.full_name ||
                authData.user.email?.split("@")[0] ||
                "ผู้ใช้งาน",
              userEmail: authData.user.email || email,
              userPassword: "managed_by_supabase_auth",
              isVerified: authData.user.email_confirmed_at != null,
            },
          ],
          { onConflict: "userId" }
        );
      }
    } catch (checkError) {
      console.error("Ban status / user sync error:", checkError);
    }
  }

  revalidatePath("/", "layout");
  redirect(redirectTo);
}

// ฟังก์ชันส่งอีเมลยืนยันตัวตนอีกครั้ง
export async function resendConfirmationEmail(email: string) {
  const cleanEmail = email.trim();
  if (!cleanEmail) {
    return { error: "กรุณาระบุอีเมลที่ต้องการส่งลิงก์ยืนยันใหม่" };
  }

  try {
    const supabase = await createClient();
    const origin = await getOriginFromHeaders();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: cleanEmail,
      options: {
        emailRedirectTo: `${origin}/auth/callback`,
      },
    });

    if (error) {
      console.error("[Auth Resend Error]:", error.message);
      return { error: mapAuthErrorToThai(error.message).text };
    }

    return {
      success:
        "ส่งอีเมลยืนยันตัวตนใหม่เรียบร้อยแล้ว กรุณาตรวจสอบกล่องจดหมาย (รวมถึง Spam/Junk)",
    };
  } catch (err) {
    console.error("[Auth Resend Exception]:", err);
    return { error: "ไม่สามารถส่งอีเมลยืนยันได้ในขณะนี้" };
  }
}

// ฟังก์ชันสำหรับสมัครสมาชิก (Register)
export async function register(formData: FormData) {
  const email = (formData.get("email") as string)?.trim();
  const password = formData.get("password") as string;
  const name = (formData.get("name") as string)?.trim();

  if (!name || !email || !password) {
    return { error: "กรุณากรอกข้อมูลให้ครบถ้วน" };
  }

  if (password.length < 6) {
    return { error: "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร" };
  }

  const supabase = await createClient();
  const origin = await getOriginFromHeaders();

  let authData;
  try {
    // 1. สมัครสมาชิกผ่าน Supabase Auth
    const res = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin}/auth/callback`,
        data: {
          full_name: name,
        },
      },
    });

    if (res.error) {
      console.error("[Auth Register Error]:", res.error.message);
      return { error: mapAuthErrorToThai(res.error.message).text };
    }

    authData = res.data;
  } catch (err) {
    console.error("[Auth Register Exception]:", err);
    const msg = err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการเชื่อมต่อระบบ";
    return { error: mapAuthErrorToThai(msg).text };
  }

  // กรณีอีเมลนี้สมัครไว้แล้ว (Supabase คืน identities เป็นอาร์เรย์ว่างเพื่อกัน enumeration)
  if (
    authData.user &&
    Array.isArray(authData.user.identities) &&
    authData.user.identities.length === 0
  ) {
    return {
      error: "อีเมลนี้ถูกสมัครสมาชิกไว้แล้ว กรุณาเข้าสู่ระบบแทน",
    };
  }

  // 2. บันทึกข้อมูลลงตาราง users_tb ด้วย Admin Client (เพื่อไม่ติด RLS ตอนที่ยังไม่ยืนยันอีเมล)
  if (authData.user) {
    try {
      const adminClient = createAdminClient();
      const { error: dbError } = await adminClient.from("users_tb").upsert(
        [
          {
            userId: authData.user.id,
            userName: name,
            userEmail: email,
            userPassword: "managed_by_supabase_auth",
            isVerified: authData.user.email_confirmed_at != null,
          },
        ],
        { onConflict: "userId" }
      );

      if (dbError) {
        console.error("Database Insert Error:", dbError);
      }
    } catch (err) {
      console.error("Admin Client sync error:", err);
    }
  }

  // หากปิด Confirm Email ใน Supabase ระบบจะสร้าง Session ให้ทันที -> พาเข้าหน้าหลักได้เลย
  if (authData.session) {
    revalidatePath("/", "layout");
    redirect("/");
  }

  // หากเปิด Confirm Email ไว้ -> แจ้งให้ไปยืนยันอีเมลก่อนเข้าสู่ระบบ
  redirect(
    `/login?message=${encodeURIComponent(
      "สมัครสมาชิกสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันตัวตนก่อนเข้าสู่ระบบ"
    )}`
  );
}

// ฟังก์ชันขอลิงก์รีเซ็ตรหัสผ่านทางอีเมล (Forgot Password)
export async function requestPasswordReset(formData: FormData) {
  const email = (formData.get("email") as string)?.trim();

  if (!email) {
    return { error: "กรุณากรอกอีเมลที่ใช้สมัครสมาชิก" };
  }

  try {
    const supabase = await createClient();
    const origin = await getOriginFromHeaders();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/auth/callback?next=/reset-password`,
    });

    if (error) {
      console.error("[Auth Forgot Password Error]:", error.message);
      return { error: mapAuthErrorToThai(error.message).text };
    }

    return {
      success:
        "ส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปยังอีเมลของคุณแล้ว กรุณาตรวจสอบกล่องจดหมาย (รวมถึง Spam/Junk)",
    };
  } catch (err) {
    console.error("[Auth Forgot Password Exception]:", err);
    const msg =
      err instanceof Error ? err.message : "ไม่สามารถส่งคำขอรีเซ็ตรหัสผ่านได้ในขณะนี้";
    return { error: mapAuthErrorToThai(msg).text };
  }
}

// ฟังก์ชันตั้งรหัสผ่านใหม่ (Reset Password)
export async function updatePassword(formData: FormData) {
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!password || !confirmPassword) {
    return { error: "กรุณากรอกรหัสผ่านใหม่ให้ครบทั้งสองช่อง" };
  }

  if (password.length < 6) {
    return { error: "รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร" };
  }

  if (password !== confirmPassword) {
    return { error: "รหัสผ่านทั้งสองช่องไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง" };
  }

  const supabase = await createClient();

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        error:
          "ลิงก์รีเซ็ตรหัสผ่านหมดอายุหรือไม่ถูกต้อง กรุณาขอลิงก์รีเซ็ตรหัสผ่านใหม่อีกครั้ง",
      };
    }

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      console.error("[Auth Update Password Error]:", error.message);
      return { error: mapAuthErrorToThai(error.message).text };
    }

    // ออกจาก recovery session เพื่อให้ผู้ใช้เข้าสู่ระบบด้วยรหัสผ่านใหม่
    await supabase.auth.signOut();
  } catch (err) {
    console.error("[Auth Update Password Exception]:", err);
    const msg =
      err instanceof Error ? err.message : "ไม่สามารถเปลี่ยนรหัสผ่านได้ในขณะนี้";
    return { error: mapAuthErrorToThai(msg).text };
  }

  revalidatePath("/", "layout");
  redirect(
    `/login?message=${encodeURIComponent(
      "เปลี่ยนรหัสผ่านสำเร็จแล้ว กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่"
    )}`
  );
}

// ฟังก์ชันสำหรับออกจากระบบ (Logout)
export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
