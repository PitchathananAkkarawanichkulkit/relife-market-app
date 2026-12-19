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
          className="brutal-btn-sm brutal-btn-white text-xs font-bold text-[#dc2626] px-3 py-1.5 rounded-full shrink-0"
        >
          รายงานปัญหา
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="w-full flex items-center justify-center gap-1.5 mt-3 text-[#64748b] hover:text-[#dc2626] transition-colors text-xs font-bold py-2 cursor-pointer"
        >
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
            />
          </svg>
          รายงานประกาศนี้
        </button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/50 backdrop-blur-xs">
          <div className="brutal-panel rounded-3xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 bg-[#FFB800] border-b-2 border-[#0f172a] flex justify-between items-center">
              <h2 className="text-base font-extrabold text-[#0f172a]">
                รายงานประกาศ
              </h2>
              <button
                type="button"
                onClick={handleClose}
                className="w-8 h-8 rounded-full brutal-btn-sm brutal-btn-white text-[#0f172a] flex items-center justify-center"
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
                    strokeWidth={2.4}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5 bg-white">
              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-[#475569]">
                  เลือกเหตุผลที่รายงาน
                </label>
                <div className="space-y-2">
                  {PREDEFINED_REASONS.map((r) => (
                    <label
                      key={r}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white border-2 border-[#0f172a] hover:bg-[#fffbeb] cursor-pointer transition-colors"
                    >
                      <input
                        type="radio"
                        name="reportReason"
                        value={r}
                        checked={selectedReason === r}
                        onChange={(e) => setSelectedReason(e.target.value)}
                        className="accent-[#ef4444] w-4 h-4"
                      />
                      <span className="text-[#0f172a] text-sm font-semibold">
                        {r}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {selectedReason === "อื่นๆ" && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-extrabold text-[#475569]">
                    ระบุรายละเอียดเพิ่มเติม
                  </label>
                  <textarea
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    className="brutal-input w-full rounded-2xl p-3.5 text-sm resize-none h-24"
                    placeholder="อธิบายเหตุผลที่ต้องการรายงาน..."
                    required
                  />
                </div>
              )}

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="brutal-btn-sm brutal-btn-white flex-1 px-4 py-2.5 rounded-full text-sm font-extrabold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={!finalReason || isSubmitting}
                  className="brutal-btn-sm brutal-btn-red flex-1 px-4 py-2.5 rounded-full text-sm font-extrabold"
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
