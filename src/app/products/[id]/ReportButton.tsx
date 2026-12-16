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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-md">
          <div className="glass-panel rounded-4xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-white/60 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">รายงานสินค้า</h2>
              <button
                type="button"
                onClick={handleClose}
                className="w-8 h-8 rounded-full glass-btn-soft text-slate-500 hover:text-slate-800 flex items-center justify-center"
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="space-y-2.5">
                <label className="block text-sm font-semibold text-slate-700">
                  เลือกเหตุผลที่รายงาน
                </label>
                <div className="space-y-2">
                  {PREDEFINED_REASONS.map((r) => (
                    <label
                      key={r}
                      className="flex items-center gap-3 p-3 rounded-2xl glass-pill hover:bg-white/80 cursor-pointer transition-colors"
                    >
                      <input
                        type="radio"
                        name="reportReason"
                        value={r}
                        checked={selectedReason === r}
                        onChange={(e) => setSelectedReason(e.target.value)}
                        className="text-rose-500 focus:ring-rose-500 w-4 h-4 border-slate-300"
                      />
                      <span className="text-slate-700 text-sm">{r}</span>
                    </label>
                  ))}
                </div>
              </div>

              {selectedReason === "อื่นๆ" && (
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    โปรดระบุรายละเอียดเพิ่มเติม
                  </label>
                  <textarea
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    className="glass-input w-full rounded-2xl p-3.5 text-sm resize-none h-24"
                    placeholder="อธิบายเหตุผลที่คุณรายงานสินค้านี้..."
                    required
                  />
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="glass-btn-soft flex-1 px-4 py-3 rounded-full font-medium text-slate-700"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={!finalReason || isSubmitting}
                  className="flex-1 px-4 py-3 bg-linear-to-r from-rose-500 to-pink-500 text-white rounded-full font-semibold shadow-lg hover:brightness-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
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
