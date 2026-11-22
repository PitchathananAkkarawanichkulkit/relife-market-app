"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/admin";

export async function toggleUserBan(userId: string, currentStatus: string) {
  const { error: authError, user: adminUser, adminClient } =
    await requireAdmin();
  if (authError || !adminClient || !adminUser) {
    return { error: authError || "ไม่มีสิทธิ์ดำเนินการ" };
  }

  if (userId === adminUser.id) {
    return { error: "ไม่สามารถระงับบัญชีของตนเองได้" };
  }

  // ป้องกันการแบนบัญชี Admin คนอื่น
  const { data: targetUser } = await adminClient
    .from("users_tb")
    .select("role")
    .eq("userId", userId)
    .maybeSingle();

  if (targetUser?.role === "admin") {
    return { error: "ไม่สามารถระงับบัญชีผู้ดูแลระบบได้" };
  }

  const newStatus = currentStatus === "Active" ? "Banned" : "Active";

  const { error } = await adminClient
    .from("users_tb")
    .update({ status: newStatus })
    .eq("userId", userId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/users");
  return { success: true, newStatus };
}
