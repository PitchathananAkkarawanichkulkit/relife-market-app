"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function getSafeRedirectPath(rawPath: FormDataEntryValue | null): string {
  if (typeof rawPath !== "string") return "/";
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/";
  return trimmed;
}

// ฟังก์ชันสำหรับเข้าสู่ระบบ (Login)
export async function login(formData: FormData) {
  const email = (formData.get("email") as string)?.trim();
  const password = formData.get("password") as string;
  const redirectTo = getSafeRedirectPath(formData.get("redirectedFrom"));
  const supabase = await createClient();

  const { data: authData, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง" };
  }

  // ตรวจสอบว่าบัญชีถูกระงับ (Banned) หรือไม่
  if (authData.user) {
    try {
      const adminClient = createAdminClient();
      const { data: dbUser } = await adminClient
        .from("users_tb")
        .select("status")
        .eq("userId", authData.user.id)
        .maybeSingle();

      if (dbUser?.status === "Banned") {
        await supabase.auth.signOut();
        return {
          error: "บัญชีของคุณถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ",
        };
      }
    } catch (checkError) {
      console.error("Ban status check error:", checkError);
    }
  }

  revalidatePath("/", "layout");
  redirect(redirectTo);
}

// ฟังก์ชันสำหรับสมัครสมาชิก (Register)
export async function register(formData: FormData) {
  const email = (formData.get("email") as string)?.trim();
  const password = formData.get("password") as string;
  const name = (formData.get("name") as string)?.trim();
  const supabase = await createClient();

  // 1. สมัครสมาชิกผ่าน Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name,
      },
    },
  });

  if (authError) {
    return { error: authError.message };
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

  redirect(
    `/login?message=${encodeURIComponent(
      "สมัครสมาชิกสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันตัวตนก่อนเข้าสู่ระบบ"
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
