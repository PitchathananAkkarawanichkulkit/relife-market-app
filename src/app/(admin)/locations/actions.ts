"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/admin";
import type { PickupLocation } from "@/types";

export async function addLocation(name: string, description: string) {
  const { error: authError, adminClient } = await requireAdmin();
  if (authError || !adminClient) {
    return { error: authError || "ไม่มีสิทธิ์ดำเนินการ" };
  }

  const cleanName = name.trim();
  const cleanDescription = description.trim();
  if (!cleanName) {
    return { error: "กรุณาระบุชื่อสถานที่" };
  }

  const { data, error } = await adminClient
    .from("pickup_locations_tb")
    .insert([{ locationName: cleanName, description: cleanDescription }])
    .select("locationId, locationName, description")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/locations");
  revalidatePath("/products");
  return { success: true, location: data as PickupLocation };
}

export async function deleteLocation(locationId: number) {
  const { error: authError, adminClient } = await requireAdmin();
  if (authError || !adminClient) {
    return { error: authError || "ไม่มีสิทธิ์ดำเนินการ" };
  }

  const { error } = await adminClient
    .from("pickup_locations_tb")
    .delete()
    .eq("locationId", locationId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/locations");
  revalidatePath("/products");
  return { success: true };
}
