import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/**
 * สร้าง Supabase Admin Client (Service Role) สำหรับงานฝั่ง Server ที่ต้องข้าม RLS
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY"
    );
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * ตรวจสอบสิทธิ์ผู้ดูแลระบบ (Admin) ภายใน Server Actions / Route Handlers
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "กรุณาเข้าสู่ระบบก่อนดำเนินการ", user: null, adminClient: null };
  }

  const adminClient = createAdminClient();
  const { data: dbUser, error } = await adminClient
    .from("users_tb")
    .select("role, status")
    .eq("userId", user.id)
    .maybeSingle();

  if (error || !dbUser) {
    return { error: "ไม่สามารถตรวจสอบสิทธิ์ผู้ใช้งานได้", user: null, adminClient: null };
  }

  if (dbUser.status === "Banned") {
    return { error: "บัญชีของคุณถูกระงับการใช้งาน", user: null, adminClient: null };
  }

  if (dbUser.role !== "admin") {
    return { error: "คุณไม่มีสิทธิ์ผู้ดูแลระบบ (Admin)", user: null, adminClient: null };
  }

  return { error: null, user, adminClient };
}
