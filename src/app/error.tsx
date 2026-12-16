"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("System Error caught by boundary:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[55vh] text-center px-4">
      <div className="glass-panel rounded-[2.25rem] p-8 sm:p-12 max-w-md w-full flex flex-col items-center">
        <div className="w-16 h-16 bg-rose-500/15 text-rose-600 rounded-full flex items-center justify-center mb-6 border border-white/70">
          <svg
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            className="w-8 h-8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          เกิดข้อผิดพลาดบางอย่าง
        </h2>
        <p className="text-slate-600 mb-8 text-sm">
          ระบบไม่สามารถประมวลผลคำขอของคุณได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง
        </p>
        <div className="flex gap-3 w-full">
          <button
            onClick={() => reset()}
            className="glass-btn-primary flex-1 px-5 py-3 rounded-full font-semibold text-sm"
          >
            ลองใหม่อีกครั้ง
          </button>
          <Link
            href="/"
            className="glass-btn-soft flex-1 px-5 py-3 rounded-full font-semibold text-sm text-slate-700"
          >
            กลับหน้าหลัก
          </Link>
        </div>
      </div>
    </div>
  );
}
