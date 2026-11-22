"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { login } from "../actions";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [redirectedFrom, setRedirectedFrom] = useState("/");
  const [isLoading, setIsLoading] = useState(false);

  const handleClientSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setErrorMsg("");

    const result = await login(formData);

    if (result?.error) {
      setErrorMsg(result.error);
      setIsLoading(false);
    }
  };

  // ดึง error / message / redirectedFrom จาก URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get("error");
    const msg = params.get("message");
    const from = params.get("redirectedFrom");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (err) setErrorMsg(err);
    if (msg) setSuccessMsg(msg);
    if (from && from.startsWith("/") && !from.startsWith("//")) {
      setRedirectedFrom(from);
    }
  }, []);

  const handleGoogleLogin = async () => {
    try {
      setErrorMsg("");
      const supabase = createClient();
      const nextParam =
        redirectedFrom && redirectedFrom !== "/"
          ? `?next=${encodeURIComponent(redirectedFrom)}`
          : "";
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${location.origin}/auth/callback${nextParam}`,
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
        setErrorMsg("เกิดข้อผิดพลาดในการเข้าสู่ระบบด้วย Google");
      }
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 bg-white p-8 sm:p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">
          เข้าสู่ระบบ
        </h1>
        <p className="text-slate-500 text-sm">
          เข้าสู่ระบบหรือสมัครสมาชิกเพื่อเริ่มต้นซื้อขายสินค้ามือสอง
        </p>
      </div>

      <form action={handleClientSubmit} className="space-y-4">
        <input type="hidden" name="redirectedFrom" value={redirectedFrom} />

        {successMsg && (
          <div className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm rounded-xl text-center font-medium">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-red-50 text-red-600 border border-red-200 text-sm rounded-xl text-center font-medium">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            อีเมล (Email)
          </label>
          <input
            type="email"
            name="email"
            required
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
            placeholder="student@university.ac.th"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            รหัสผ่าน (Password)
          </label>
          <input
            type="password"
            name="password"
            required
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
            placeholder="รหัสผ่าน"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-slate-900 text-white py-3.5 px-4 rounded-xl font-semibold hover:bg-slate-800 transition-colors disabled:opacity-50 shadow-sm mt-2"
        >
          {isLoading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ (Login)"}
        </button>
      </form>

      <div className="mt-6">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-slate-400">หรือ</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="mt-6 w-full flex items-center justify-center gap-3 bg-white border border-slate-200 text-slate-700 py-3 px-4 rounded-xl font-semibold hover:bg-slate-50 transition-colors shadow-sm"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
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
          เข้าสู่ระบบด้วย Google
        </button>
      </div>

      <div className="mt-8 text-center text-sm text-slate-600">
        ยังไม่มีบัญชีสมาชิก?{" "}
        <Link
          href="/register"
          className="text-indigo-600 hover:text-indigo-700 hover:underline font-semibold transition-colors"
        >
          สมัครสมาชิกที่นี่
        </Link>
      </div>
    </div>
  );
}
