"use client";

import { useState } from "react";
import { deleteReportedProduct, ignoreReport } from "./actions";

interface ReportItem {
  id: string;
  productId: string;
  title: string;
  seller: string;
  reason: string;
  date: string;
}

export default function DashboardClient({ initialReports }: { initialReports: ReportItem[] }) {
  const [reports, setReports] = useState<ReportItem[]>(initialReports);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const handleDeletePost = async (reportId: string, productId: string) => {
    if (confirm("คุณแน่ใจหรือไม่ว่าต้องการลบประกาศนี้?")) {
      setIsProcessing(reportId);
      const result = await deleteReportedProduct(productId, reportId);
      if (result.error) {
        alert("ลบไม่สำเร็จ: " + result.error);
      } else {
        setReports(reports.filter((r) => r.id !== reportId));
        alert("ลบประกาศเรียบร้อยแล้ว");
      }
      setIsProcessing(null);
    }
  };

  const handleIgnore = async (reportId: string) => {
    if (confirm("เพิกเฉยต่อรายงานนี้และลบออกจากคิว?")) {
      setIsProcessing(reportId);
      const result = await ignoreReport(reportId);
      if (result.error) {
        alert("เกิดข้อผิดพลาด: " + result.error);
      } else {
        setReports(reports.filter((r) => r.id !== reportId));
      }
      setIsProcessing(null);
    }
  };

  return (
    <div className="glass-panel rounded-4xl overflow-hidden">
      <div className="px-6 py-4 border-b border-white/60 bg-white/40">
        <h2 className="text-lg font-bold text-slate-900">รายการสินค้าที่ถูกรายงานรอการตรวจสอบ</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/30 border-b border-white/60 text-sm text-slate-600">
              <th className="px-6 py-3.5 font-semibold">ชื่อสินค้า</th>
              <th className="px-6 py-3.5 font-semibold">ผู้ลงขาย</th>
              <th className="px-6 py-3.5 font-semibold">เหตุผลที่รายงาน</th>
              <th className="px-6 py-3.5 font-semibold">วันที่</th>
              <th className="px-6 py-3.5 font-semibold text-right">การจัดการ</th>
            </tr>
          </thead>
          <tbody className="text-sm text-slate-700 divide-y divide-white/50">
            {reports.length > 0 ? (
              reports.map((report) => (
                <tr key={report.id} className="hover:bg-white/40 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900">{report.title}</td>
                  <td className="px-6 py-4">{report.seller}</td>
                  <td className="px-6 py-4 text-rose-600 font-medium">{report.reason}</td>
                  <td className="px-6 py-4 text-slate-500">{report.date}</td>
                  <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                    <button 
                      onClick={() => handleIgnore(report.id)}
                      disabled={isProcessing === report.id}
                      className="glass-btn-soft px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-600 disabled:opacity-50"
                    >
                      เพิกเฉย
                    </button>
                    <button 
                      onClick={() => handleDeletePost(report.id, report.productId)}
                      disabled={isProcessing === report.id}
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-rose-500/90 text-white hover:bg-rose-600 transition disabled:opacity-50"
                    >
                      {isProcessing === report.id ? "กำลังประมวลผล..." : "ลบประกาศ"}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
                  ไม่มีรายการที่ถูกรายงานในขณะนี้
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
