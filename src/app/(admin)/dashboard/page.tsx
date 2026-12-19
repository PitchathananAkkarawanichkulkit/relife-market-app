import { createAdminClient } from "@/lib/supabase/admin";
import { extractRelation } from "@/lib/utils";
import DashboardClient from "./DashboardClient";

interface JoinedProduct {
  productTitle?: string;
  userId?: string;
  users_tb?: { userName?: string } | { userName?: string }[] | null;
}

export default async function AdminDashboardPage() {
  const supabase = createAdminClient();

  // ดึงข้อมูลสถิติและรายการรายงานผ่าน Admin Client (ผ่านการตรวจสิทธิ์แล้วใน (admin)/layout.tsx)
  const [
    { count: totalUsers },
    { count: activeProducts },
    { data: reportsData },
  ] = await Promise.all([
    supabase.from("users_tb").select("*", { count: "exact", head: true }),
    supabase
      .from("products_tb")
      .select("*", { count: "exact", head: true })
      .eq("productStatus", "Available"),
    supabase
      .from("reports_tb")
      .select(
        `
        id,
        reason,
        created_at,
        product_id,
        products_tb (
          productTitle,
          userId,
          users_tb ( userName )
        ),
        users_tb!reports_tb_reporter_id_fkey ( userName )
      `
      )
      .order("created_at", { ascending: false }),
  ]);

  const stats = {
    totalUsers: totalUsers || 0,
    activeProducts: activeProducts || 0,
    reportedItems: reportsData ? reportsData.length : 0,
  };

  const formattedReports = (reportsData || []).map((report) => {
    const product = extractRelation(
      report.products_tb as unknown as JoinedProduct | JoinedProduct[] | null
    );
    const seller = extractRelation(product?.users_tb);

    return {
      id: String(report.id),
      productId: String(report.product_id),
      title: product?.productTitle || "ไม่ทราบชื่อสินค้า",
      seller: seller?.userName || "ไม่ระบุผู้ใช้",
      reason: String(report.reason || ""),
      date: new Date(report.created_at).toLocaleDateString("th-TH"),
    };
  });

  return (
    <div className="space-y-6">
      {/* การ์ดสถิติ 3 ช่องสไตล์ Neo-Brutalist */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="brutal-card rounded-3xl p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-[#475569]">
              ผู้ใช้งานทั้งหมด
            </span>
            <span className="brutal-pill text-[11px] font-extrabold text-[#0057E7] px-3 py-0.5 rounded-full">
              USERS
            </span>
          </div>
          <p className="text-4xl font-extrabold text-brand-gradient">
            {stats.totalUsers}
          </p>
          <p className="text-xs text-[#64748b]">บัญชีสมาชิกในระบบ</p>
        </div>

        <div className="brutal-card-yellow rounded-3xl p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-[#0f172a]">
              สินค้าที่กำลังลงขาย
            </span>
            <span className="bg-white border-2 border-[#0f172a] text-[11px] font-extrabold px-3 py-0.5 rounded-full">
              ACTIVE
            </span>
          </div>
          <p className="text-4xl font-extrabold text-[#0f172a]">
            {stats.activeProducts}
          </p>
          <p className="text-xs text-[#0f172a]/80 font-semibold">
            ประกาศพร้อมขายปัจจุบัน
          </p>
        </div>

        <div className="brutal-card-danger rounded-3xl p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-[#9f1239]">
              รายงานรอตรวจสอบ
            </span>
            <span className="bg-[#ef4444] text-white border-2 border-[#0f172a] text-[11px] font-extrabold px-3 py-0.5 rounded-full">
              ALERTS
            </span>
          </div>
          <p className="text-4xl font-extrabold text-[#be123c]">
            {stats.reportedItems}
          </p>
          <p className="text-xs text-[#9f1239]/80 font-semibold">
            รายการแจ้งปัญหาจากผู้ใช้
          </p>
        </div>
      </div>

      <DashboardClient initialReports={formattedReports} />
    </div>
  );
}
