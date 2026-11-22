"use server";

import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export async function submitReport(productId: string, reason: string) {
  const supabase = await createClient();

  // Get current logged in user (the reporter)
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  
  if (userError || !user) {
    return { error: "กรุณาเข้าสู่ระบบก่อนทำการรายงานสินค้า" };
  }

  // Use Service Role Key to bypass RLS for inserting the report
  const supabaseAdmin = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Insert report into reports_tb
  const { error } = await supabaseAdmin
    .from("reports_tb")
    .insert({
      product_id: productId,
      reason: reason,
      reporter_id: user.id
    });

  if (error) {
    console.error("Error submitting report:", error);
    return { error: "เกิดข้อผิดพลาด: " + error.message };
  }

  return { success: true };
}
