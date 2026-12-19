"use client";

import { useState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "../actions";

export default function ForgotPasswordPage() {
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;

    const formData = new FormData(e.currentTarget);
    setIsLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const result = await requestPasswordReset(formData);
      if (result?.error) {
        setErrorMsg(result.error);
      } else if (result?.success) {
        setSuccessMsg(result.success);
      }
    } catch (err) {
      console.error("Forgot password error:", err);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "ไม่สามารถส่งคำขอรีเซ็ตรหัสผ่านได้ กรุณาลองใหม่อีกครั้ง"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-6 mb-10 brutal-panel p-6 sm:p-8 rounded-3xl">
      <div className="mb-6 flex items-center gap-3">
        <span className="w-10 h-10 rounded-full bg-[#FFB800] border-2 border-[#0f172a] shadow-[2px_2px_0_#0f172a] text-[#0f172a] flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-[#0f172a] tracking-tight">
            ลืมรหัสผ่าน
          </h1>
          <p className="text-[#475569] text-xs mt-0.5">
            กรอกอีเมลเพื่อรับลิงก์ตั้งรหัสผ่านใหม่ทางอีเมล
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {successMsg && (
          <div className="p-3.5 bg-[#d8f5ec] text-[#0f766e] border-2 border-[#0f172a] text-sm font-semibold rounded-2xl">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 bg-[#fff1f2] text-[#be123c] border-2 border-[#0f172a] text-sm font-semibold rounded-2xl">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
            อีเมลที่ใช้สมัครสมาชิก
          </label>
          <input
            type="email"
            name="email"
            required
            className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
            placeholder="student@university.ac.th"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="brutal-btn brutal-btn-blue w-full py-3 px-4 rounded-full text-sm font-extrabold mt-2"
        >
          {isLoading ? "กำลังส่งลิงก์รีเซ็ต..." : "ส่งลิงก์ตั้งรหัสผ่านใหม่"}
        </button>
      </form>

      <div className="mt-7 pt-5 border-t border-[#e2e8f0] text-center text-sm text-[#475569]">
        จำรหัสผ่านได้แล้ว?{" "}
        <Link
          href="/login"
          className="text-[#0057E7] hover:underline font-extrabold"
        >
          กลับไปหน้าเข้าสู่ระบบ
        </Link>
      </div>
    </div>
  );
}
