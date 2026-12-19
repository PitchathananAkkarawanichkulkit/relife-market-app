import { createAdminClient } from "@/lib/supabase/admin";
import UsersTable from "./UsersTable";
import { User } from "@/types";

export default async function AdminUsersPage() {
  const supabase = createAdminClient();

  // ดึงข้อมูลผู้ใช้ทั้งหมดจากฐานข้อมูล (ไม่ดึง userPassword)
  const { data: users, error } = await supabase
    .from("users_tb")
    .select("userId, userName, userEmail, isVerified, role, status, createdAt")
    .order("createdAt", { ascending: false });

  if (error) {
    console.error("Error fetching users:", error);
  }

  return (
    <div className="space-y-4">
      <UsersTable initialUsers={(users || []) as User[]} />
    </div>
  );
}
