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
    <div className="brutal-card-lg rounded-3xl overflow-hidden">
      <div className="px-6 py-4 border-b-2 border-[#0f172a] bg-[#f8fafc] flex items-center justify-between">
        <h2 className="text-base font-extrabold text-[#0f172a]">
          รายการสินค้าที่ถูกรายงาน
        </h2>
        <span className="brutal-pill-yellow text-xs font-extrabold px-3 py-0.5 rounded-full">
          {reports.length} รายการ
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#e2e8f0] text-xs text-[#475569]">
              <th className="px-6 py-3.5 font-bold">ชื่อสินค้า</th>
              <th className="px-6 py-3.5 font-bold">ผู้ลงขาย</th>
              <th className="px-6 py-3.5 font-bold">เหตุผลที่รายงาน</th>
              <th className="px-6 py-3.5 font-bold">วันที่</th>
              <th className="px-6 py-3.5 font-bold text-right">การจัดการ</th>
            </tr>
          </thead>
          <tbody className="text-sm text-[#0f172a] divide-y divide-[#f1f5f9]">
            {reports.length > 0 ? (
              reports.map((report) => (
                <tr key={report.id} className="hover:bg-[#f8fafc] transition-colors">
                  <td className="px-6 py-4 font-extrabold text-[#0f172a]">{report.title}</td>
                  <td className="px-6 py-4 font-medium">{report.seller}</td>
                  <td className="px-6 py-4 text-[#dc2626] font-bold">{report.reason}</td>
                  <td className="px-6 py-4 text-[#64748b] text-xs font-medium">{report.date}</td>
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2 text-xs">
                      <button
                        onClick={() => handleIgnore(report.id)}
                        disabled={isProcessing === report.id}
                        className="brutal-btn-sm brutal-btn-white px-3.5 py-1 rounded-full font-extrabold"
                      >
                        เพิกเฉย
                      </button>
                      <button
                        onClick={() => handleDeletePost(report.id, report.productId)}
                        disabled={isProcessing === report.id}
                        className="brutal-btn-sm brutal-btn-red px-3.5 py-1 rounded-full font-extrabold"
                      >
                        {isProcessing === report.id ? "กำลังดำเนินการ..." : "ลบประกาศ"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-[#64748b] text-sm font-medium">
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
