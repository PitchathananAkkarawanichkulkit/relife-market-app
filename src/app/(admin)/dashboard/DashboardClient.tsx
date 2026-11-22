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
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
        <h2 className="text-lg font-semibold text-gray-800">รายการสินค้าที่ถูกรายงานรอการตรวจสอบ</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white border-b border-gray-100 text-sm text-gray-500">
              <th className="px-6 py-3 font-medium">ชื่อสินค้า</th>
              <th className="px-6 py-3 font-medium">ผู้ลงขาย</th>
              <th className="px-6 py-3 font-medium">เหตุผลที่รายงาน</th>
              <th className="px-6 py-3 font-medium">วันที่</th>
              <th className="px-6 py-3 font-medium text-right">การจัดการ</th>
            </tr>
          </thead>
          <tbody className="text-sm text-gray-700">
            {reports.length > 0 ? (
              reports.map((report) => (
                <tr key={report.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{report.title}</td>
                  <td className="px-6 py-4">{report.seller}</td>
                  <td className="px-6 py-4 text-red-500">{report.reason}</td>
                  <td className="px-6 py-4">{report.date}</td>
                  <td className="px-6 py-4 text-right space-x-3">
                    <button 
                      onClick={() => handleIgnore(report.id)}
                      disabled={isProcessing === report.id}
                      className="text-gray-500 hover:text-gray-700 hover:underline disabled:opacity-50"
                    >
                      เพิกเฉย
                    </button>
                    <button 
                      onClick={() => handleDeletePost(report.id, report.productId)}
                      disabled={isProcessing === report.id}
                      className="text-red-600 hover:underline font-medium disabled:opacity-50"
                    >
                      {isProcessing === report.id ? "กำลังประมวลผล..." : "ลบประกาศ"}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  ไม่มีรายการที่ถูกรายงาน (หรือตาราง reports_tb ยังไม่ได้สร้าง)
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
