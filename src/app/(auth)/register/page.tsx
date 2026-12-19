"use client";

import { useState } from "react";
import Link from "next/link";
import { register } from "../actions";
import { createClient } from "@/lib/supabase/client";

function isNextRedirectError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "digest" in err &&
    typeof (err as { digest?: unknown }).digest === "string" &&
    (err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
  );
}

export default function RegisterPage() {
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password !== confirmPassword) {
      setErrorMsg("รหัสผ่านไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง");
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      const result = await register(formData);
      if (result?.error) {
        setErrorMsg(result.error);
        setIsLoading(false);
      }
    } catch (err) {
      if (isNextRedirectError(err)) {
        return;
      }
      console.error("Register submit error:", err);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "เกิดข้อผิดพลาดในการสมัครสมาชิก กรุณาลองใหม่อีกครั้ง"
      );
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setErrorMsg("");
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${location.origin}/auth/callback`,
        },
      });
      if (error) {
        if (error.message.toLowerCase().includes("provider is not enabled")) {
          setErrorMsg(
            "ยังไม่ได้เปิดใช้งาน Google Login ใน Supabase (Authentication → Providers → Google)"
          );
        } else {
          setErrorMsg(error.message);
        }
      }
    } catch (err) {
      if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg("เกิดข้อผิดพลาดในการสมัครสมาชิกด้วย Google");
      }
    }
  };

  return (
    <div className="max-w-md mx-auto mt-6 mb-10 brutal-panel p-6 sm:p-8 rounded-3xl">
      <div className="mb-6 flex items-center gap-3">
        <span className="w-10 h-10 rounded-full bg-[#0057E7] border-2 border-[#0f172a] shadow-[2px_2px_0_#0f172a] text-white flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-[#0f172a] tracking-tight">
            สมัครสมาชิก
          </h1>
          <p className="text-[#475569] text-xs mt-0.5">
            สร้างบัญชี ReLife Market สำหรับนักศึกษามหาวิทยาลัย
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3.5 bg-[#fff1f2] text-[#be123c] border-2 border-[#0f172a] text-sm font-semibold rounded-2xl">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
            ชื่อแสดงผล
          </label>
          <input
            type="text"
            name="name"
            required
            className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
            อีเมลมหาวิทยาลัย
          </label>
          <input
            type="email"
            name="email"
            required
            className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
            รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)
          </label>
          <input
            type="password"
            name="password"
            required
            minLength={6}
            className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
            ยืนยันรหัสผ่าน
          </label>
          <input
            type="password"
            name="confirmPassword"
            required
            className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="brutal-btn brutal-btn-blue w-full py-3 px-4 rounded-full text-sm font-extrabold mt-2"
        >
          {isLoading ? "กำลังสร้างบัญชี..." : "สมัครสมาชิก"}
        </button>
      </form>

      <div className="mt-6">
        <div className="relative flex items-center justify-center my-5">
          <div className="w-full border-t-2 border-[#e2e8f0]"></div>
          <span className="bg-white px-3 text-xs font-bold text-[#64748b] absolute">
            หรือ
          </span>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="brutal-btn-sm brutal-btn-white w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-full text-sm font-extrabold"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          สมัครสมาชิกด้วย Google
        </button>
      </div>

      <div className="mt-7 pt-5 border-t border-[#e2e8f0] text-center text-sm text-[#475569]">
        มีบัญชีสมาชิกอยู่แล้ว?{" "}
        <Link
          href="/login"
          className="text-[#0057E7] hover:underline font-extrabold"
        >
          เข้าสู่ระบบ
        </Link>
      </div>
    </div>
  );
}
