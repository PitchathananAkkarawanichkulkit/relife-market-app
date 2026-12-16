"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { login, resendConfirmationEmail } from "../actions";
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

export default function LoginPage() {
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [redirectedFrom, setRedirectedFrom] = useState("/");
  const [isLoading, setIsLoading] = useState(false);
  const [unconfirmedEmail, setUnconfirmedEmail] = useState("");
  const [isResending, setIsResending] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;

    const formData = new FormData(e.currentTarget);
    setIsLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    setUnconfirmedEmail("");

    try {
      const result = await login(formData);
      if (result?.error) {
        setErrorMsg(result.error);
        if (result.needsEmailConfirmation && result.email) {
          setUnconfirmedEmail(result.email);
        }
        setIsLoading(false);
      }
    } catch (err) {
      if (isNextRedirectError(err)) {
        return;
      }
      console.error("Login submit error:", err);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "เกิดข้อผิดพลาดในการเข้าสู่ระบบ กรุณาลองใหม่อีกครั้ง"
      );
      setIsLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!unconfirmedEmail || isResending) return;
    setIsResending(true);
    setErrorMsg("");
    const res = await resendConfirmationEmail(unconfirmedEmail);
    setIsResending(false);

    if (res.error) {
      setErrorMsg(res.error);
    } else if (res.success) {
      setSuccessMsg(res.success);
      setUnconfirmedEmail("");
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
    <div className="max-w-md mx-auto mt-10 mb-12 glass-panel p-8 sm:p-10 rounded-[2.25rem]">
      <div className="text-center mb-8">
        <span className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold text-violet-700 mb-3">
          ✦ Welcome Back
        </span>
        <h1 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">
          เข้าสู่ระบบ
        </h1>
        <p className="text-slate-600 text-sm">
          เข้าสู่ระบบหรือสมัครสมาชิกเพื่อเริ่มต้นซื้อขายสินค้ามือสอง
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="hidden" name="redirectedFrom" value={redirectedFrom} />

        {successMsg && (
          <div className="p-3.5 bg-emerald-500/15 text-emerald-800 border border-emerald-300/60 text-sm rounded-2xl text-center font-medium">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 bg-rose-500/15 text-rose-700 border border-rose-300/60 text-sm rounded-2xl text-center font-medium space-y-2">
            <p>{errorMsg}</p>
            {unconfirmedEmail && (
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={isResending}
                className="glass-btn-soft px-4 py-1.5 rounded-full text-xs font-semibold text-violet-700 disabled:opacity-60"
              >
                {isResending
                  ? "กำลังส่งอีเมล..."
                  : "ส่งลิงก์ยืนยันอีเมลอีกครั้ง"}
              </button>
            )}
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
            className="glass-input w-full px-5 py-3 rounded-full text-sm"
            placeholder="student@university.ac.th"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-sm font-medium text-slate-700">
              รหัสผ่าน (Password)
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-violet-700 hover:text-violet-800 hover:underline transition-colors"
            >
              ลืมรหัสผ่าน?
            </Link>
          </div>
          <input
            type="password"
            name="password"
            required
            className="glass-input w-full px-5 py-3 rounded-full text-sm"
            placeholder="รหัสผ่าน"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="glass-btn-primary w-full py-3.5 px-5 rounded-full font-semibold disabled:opacity-50 mt-2"
        >
          {isLoading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ (Login)"}
        </button>
      </form>

      <div className="mt-6">
        <div className="relative flex items-center justify-center my-5">
          <div className="w-full border-t border-white/75"></div>
          <span className="glass-pill px-4 py-1 rounded-full text-xs text-slate-500 absolute">
            หรือ
          </span>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="glass-btn-soft mt-4 w-full flex items-center justify-center gap-3 py-3 px-4 rounded-full font-semibold text-slate-800"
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
          className="text-violet-700 hover:text-violet-800 hover:underline font-semibold transition-colors"
        >
          สมัครสมาชิกที่นี่
        </Link>
      </div>
    </div>
  );
}
