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
    <div className="max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Dashboard ผู้ดูแลระบบ
      </h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
          <span className="text-gray-500 text-sm font-medium">
            ผู้ใช้งานทั้งหมด
          </span>
          <span className="text-3xl font-bold text-blue-600 mt-2">
            {stats.totalUsers}
          </span>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
          <span className="text-gray-500 text-sm font-medium">
            สินค้าที่กำลังลงขาย
          </span>
          <span className="text-3xl font-bold text-green-600 mt-2">
            {stats.activeProducts}
          </span>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
          <span className="text-gray-500 text-sm font-medium">
            รายงานรอการตรวจสอบ
          </span>
          <span className="text-3xl font-bold text-red-600 mt-2">
            {stats.reportedItems}
          </span>
        </div>
      </div>

      <DashboardClient initialReports={formattedReports} />
    </div>
  );
}
