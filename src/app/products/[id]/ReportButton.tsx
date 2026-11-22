"use client";

import { useState } from "react";
import { submitReport } from "./actions";

interface ReportButtonProps {
  productId: string;
  variant?: "default" | "compact";
}

const PREDEFINED_REASONS = [
  "สินค้าผิดกฎหมายหรือสินค้าต้องห้าม",
  "รูปภาพหรือเนื้อหาไม่เหมาะสม",
  "สแปมหรือหลอกลวง (Scam)",
  "ข้อมูลสินค้าไม่ตรงตามความจริง",
  "อื่นๆ",
];

export default function ReportButton({
  productId,
  variant = "default",
}: ReportButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const finalReason =
    selectedReason === "อื่นๆ"
      ? customReason.trim()
        ? `อื่นๆ: ${customReason.trim()}`
        : ""
      : selectedReason;

  const handleClose = () => {
    setIsOpen(false);
    setSelectedReason("");
    setCustomReason("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!finalReason) {
      alert("กรุณาระบุเหตุผลในการรายงาน");
      return;
    }

    setIsSubmitting(true);
    const result = await submitReport(productId, finalReason);
    setIsSubmitting(false);

    if (result.error) {
      alert(result.error);
    } else {
      alert("ส่งรายงานสำเร็จ ผู้ดูแลระบบจะตรวจสอบโดยเร็วที่สุด");
      handleClose();
    }
  };

  return (
    <>
      {variant === "compact" ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="text-sm text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-md transition border border-transparent hover:border-red-100 shrink-0"
        >
          🚩 รายงานปัญหา
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="w-full flex items-center justify-center gap-2 mt-4 text-red-500 hover:text-red-700 font-medium transition-colors text-sm py-2"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          รายงานสินค้านี้
        </button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">รายงานสินค้า</h2>
              <button
                type="button"
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-700">
                  เลือกเหตุผลที่รายงาน
                </label>
                <div className="space-y-2">
                  {PREDEFINED_REASONS.map((r) => (
                    <label
                      key={r}
                      className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <input
                        type="radio"
                        name="reportReason"
                        value={r}
                        checked={selectedReason === r}
                        onChange={(e) => setSelectedReason(e.target.value)}
                        className="text-red-500 focus:ring-red-500 w-4 h-4 border-gray-300"
                      />
                      <span className="text-gray-700 text-sm">{r}</span>
                    </label>
                  ))}
                </div>
              </div>

              {selectedReason === "อื่นๆ" && (
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    โปรดระบุรายละเอียดเพิ่มเติม
                  </label>
                  <textarea
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-red-500 outline-none transition-all resize-none h-24"
                    placeholder="อธิบายเหตุผลที่คุณรายงานสินค้านี้..."
                    required
                  />
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={!finalReason || isSubmitting}
                  className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? "กำลังส่ง..." : "ส่งรายงาน"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
