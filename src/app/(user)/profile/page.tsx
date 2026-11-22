import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const supabase = await createClient();
  
  // 1. ตรวจสอบว่าล็อกอินหรือไม่ (เผื่อ Middleware หลุด)
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  // 2. ดึงข้อมูลผู้ใช้จากตาราง users_tb ของเรา[cite: 3]
  const { data: userData } = await supabase
    .from("users_tb")
    .select("*")
    .eq("userId", user.id)
    .maybeSingle();

  const profileName = userData?.userName || user.user_metadata?.full_name || user.email?.split("@")[0] || "ผู้ใช้งาน";
  const profileEmail = userData?.userEmail || user.email || "";
  const isVerified = userData?.isVerified ?? user.email_confirmed_at != null;

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">ข้อมูลส่วนตัว</h1>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-3xl font-bold">
            {profileName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              {profileName}
              {isVerified && (
                <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">✓ ยืนยันตัวตนแล้ว</span>
              )}
            </h2>
            <p className="text-gray-500">{profileEmail}</p>
          </div>
        </div>

        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อแสดงผล</label>
            <input
              type="text"
              disabled
              value={profileName}
              className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">อีเมลมหาวิทยาลัย</label>
            <input
              type="email"
              disabled
              value={profileEmail}
              className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500 outline-none"
            />
          </div>
          
          <div className="pt-4">
            <p className="text-sm text-gray-400">
              * การแก้ไขข้อมูลส่วนตัวอยู่ระหว่างการพัฒนา หากต้องการเปลี่ยนแปลงข้อมูลกรุณาติดต่อผู้ดูแลระบบ
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}