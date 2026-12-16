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
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
        ข้อมูลส่วนตัว
      </h1>

      <div className="glass-panel p-6 sm:p-8 rounded-[2.25rem] space-y-8">
        <div className="glass-card-iridescent rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-5">
          <div className="w-20 h-20 glass-btn-primary rounded-full flex items-center justify-center text-3xl font-bold shrink-0">
            {profileName.charAt(0).toUpperCase()}
          </div>
          <div className="text-center sm:text-left">
            <h2 className="text-2xl font-bold text-slate-900 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              {profileName}
              {isVerified && (
                <span className="glass-btn-soft text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full">
                  ✓ ยืนยันตัวตนแล้ว
                </span>
              )}
            </h2>
            <p className="text-slate-700 mt-1">{profileEmail}</p>
          </div>
        </div>

        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              ชื่อแสดงผล
            </label>
            <input
              type="text"
              disabled
              value={profileName}
              className="glass-input w-full px-5 py-3 rounded-full text-sm text-slate-600 opacity-85"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              อีเมลมหาวิทยาลัย
            </label>
            <input
              type="email"
              disabled
              value={profileEmail}
              className="glass-input w-full px-5 py-3 rounded-full text-sm text-slate-600 opacity-85"
            />
          </div>

          <div className="pt-2">
            <p className="text-xs sm:text-sm text-slate-500">
              * การแก้ไขข้อมูลส่วนตัวอยู่ระหว่างการพัฒนา หากต้องการเปลี่ยนแปลงข้อมูลกรุณาติดต่อผู้ดูแลระบบ
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}