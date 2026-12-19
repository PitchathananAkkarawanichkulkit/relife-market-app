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
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
      <div className="brutal-card-danger rounded-3xl p-8 max-w-md w-full space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-[#ef4444] border-2 border-[#0f172a] shadow-[3px_3px_0_#0f172a] text-white flex items-center justify-center text-2xl font-extrabold">
          !
        </div>
        <h2 className="text-xl font-extrabold text-[#0f172a]">
          เกิดข้อผิดพลาดบางอย่าง
        </h2>
        <p className="text-[#475569] text-sm">
          ระบบไม่สามารถประมวลผลคำขอของคุณได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง
        </p>
        <div className="flex gap-2.5 pt-2">
          <button
            onClick={() => reset()}
            className="brutal-btn brutal-btn-yellow flex-1 px-4 py-2.5 rounded-full font-extrabold text-sm"
          >
            ลองใหม่อีกครั้ง
          </button>
          <Link
            href="/"
            className="brutal-btn brutal-btn-white flex-1 px-4 py-2.5 rounded-full font-extrabold text-sm"
          >
            กลับหน้าหลัก
          </Link>
        </div>
      </div>
    </div>
  );
}
