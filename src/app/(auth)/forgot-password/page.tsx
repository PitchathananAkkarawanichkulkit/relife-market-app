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
    <div className="max-w-md mx-auto mt-10 mb-12 glass-panel p-8 sm:p-10 rounded-[2.25rem]">
      <div className="text-center mb-8">
        <span className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold text-violet-700 mb-3">
          🔑 Password Recovery
        </span>
        <h1 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">
          ลืมรหัสผ่าน
        </h1>
        <p className="text-slate-600 text-sm">
          กรอกอีเมลที่ใช้สมัครสมาชิก ระบบจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปให้ทางอีเมล
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {successMsg && (
          <div className="p-4 bg-emerald-500/15 text-emerald-800 border border-emerald-300/60 text-sm rounded-2xl text-center font-medium">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 bg-rose-500/15 text-rose-700 border border-rose-300/60 text-sm rounded-2xl text-center font-medium">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            อีเมลที่ใช้สมัครสมาชิก
          </label>
          <input
            type="email"
            name="email"
            required
            className="glass-input w-full px-5 py-3 rounded-full text-sm"
            placeholder="student@university.ac.th"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="glass-btn-primary w-full py-3.5 px-5 rounded-full font-semibold disabled:opacity-50 mt-2"
        >
          {isLoading ? "กำลังส่งลิงก์รีเซ็ต..." : "ส่งลิงก์ตั้งรหัสผ่านใหม่"}
        </button>
      </form>

      <div className="mt-8 text-center text-sm text-slate-600">
        จำรหัสผ่านได้แล้ว?{" "}
        <Link
          href="/login"
          className="text-violet-700 hover:text-violet-800 hover:underline font-semibold transition-colors"
        >
          กลับไปหน้าเข้าสู่ระบบ
        </Link>
      </div>
    </div>
  );
}
