"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/admin";

export async function deleteReportedProduct(
  productId: string,
  reportId: string
) {
  const { error: authError, adminClient } = await requireAdmin();
  if (authError || !adminClient) {
    return { error: authError || "ไม่มีสิทธิ์ดำเนินการ" };
  }

  // ลบรายงานที่ผูกกับสินค้าก่อน (เผื่อไม่ได้ตั้ง ON DELETE CASCADE)
  await adminClient.from("reports_tb").delete().eq("product_id", productId);

  const { error } = await adminClient
    .from("products_tb")
    .delete()
    .eq("productId", productId);

  if (error) {
    return { error: error.message };
  }

  // เผื่อกรณี report ยังค้างอยู่
  await adminClient.from("reports_tb").delete().eq("id", reportId);

  revalidatePath("/dashboard");
  revalidatePath("/products");
  return { success: true };
}

export async function ignoreReport(reportId: string) {
  const { error: authError, adminClient } = await requireAdmin();
  if (authError || !adminClient) {
    return { error: authError || "ไม่มีสิทธิ์ดำเนินการ" };
  }

  const { error } = await adminClient
    .from("reports_tb")
    .delete()
    .eq("id", reportId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}
