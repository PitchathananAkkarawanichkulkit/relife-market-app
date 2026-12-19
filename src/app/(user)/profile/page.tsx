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
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a]">
          ข้อมูลส่วนตัว
        </h1>
        <p className="text-xs sm:text-sm text-[#475569] mt-1">
          รายละเอียดบัญชีสมาชิก ReLife Market ของคุณ
        </p>
      </div>

      <div className="brutal-panel p-6 sm:p-8 rounded-3xl space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b-2 border-[#0f172a]">
          <div className="w-16 h-16 rounded-full bg-[#FFB800] border-2 border-[#0f172a] shadow-[3px_3px_0_#0f172a] flex items-center justify-center text-2xl font-extrabold text-[#0f172a] shrink-0">
            {profileName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#0f172a] flex flex-wrap items-center gap-2">
              {profileName}
              {isVerified && (
                <span className="status-available-pill text-xs font-extrabold px-3 py-1 rounded-full">
                  ● ยืนยันตัวตนแล้ว
                </span>
              )}
            </h2>
            <p className="text-sm text-[#475569] mt-0.5">{profileEmail}</p>
          </div>
        </div>

        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
              ชื่อแสดงผล
            </label>
            <input
              type="text"
              disabled
              value={profileName}
              className="brutal-input w-full px-4 py-2.5 rounded-full text-sm bg-[#f8fafc] text-[#475569]"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
              อีเมลมหาวิทยาลัย
            </label>
            <input
              type="email"
              disabled
              value={profileEmail}
              className="brutal-input w-full px-4 py-2.5 rounded-full text-sm bg-[#f8fafc] text-[#475569]"
            />
          </div>

          <p className="text-xs text-[#64748b] pt-1">
            หากต้องการแก้ไขข้อมูลบัญชี กรุณาติดต่อผู้ดูแลระบบ
          </p>
        </div>
      </div>
    </div>
  );
}