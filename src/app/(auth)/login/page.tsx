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
    <div className="max-w-md mx-auto mt-6 mb-10 brutal-panel p-6 sm:p-8 rounded-3xl">
      <div className="mb-6 flex items-center gap-3">
        <span className="w-10 h-10 rounded-full bg-[#FFB800] border-2 border-[#0f172a] shadow-[2px_2px_0_#0f172a] flex items-center justify-center shrink-0 text-xs font-extrabold text-[#0f172a]">
          RL
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-[#0f172a] tracking-tight">
            เข้าสู่ระบบ
          </h1>
          <p className="text-[#475569] text-xs mt-0.5">
            เข้าสู่ระบบเพื่อซื้อขายและพูดคุยใน ReLife Market
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="hidden" name="redirectedFrom" value={redirectedFrom} />

        {successMsg && (
          <div className="p-3.5 bg-[#d8f5ec] text-[#0f766e] border-2 border-[#0f172a] text-sm font-semibold rounded-2xl">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 bg-[#fff1f2] text-[#be123c] border-2 border-[#0f172a] text-sm font-semibold rounded-2xl space-y-2">
            <p>{errorMsg}</p>
            {unconfirmedEmail && (
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={isResending}
                className="brutal-btn-sm brutal-btn-white px-3.5 py-1.5 rounded-full text-xs font-extrabold"
              >
                {isResending
                  ? "กำลังส่งอีเมล..."
                  : "ส่งลิงก์ยืนยันอีเมลอีกครั้ง"}
              </button>
            )}
          </div>
        )}

        <div>
          <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
            อีเมล
          </label>
          <input
            type="email"
            name="email"
            required
            className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
            placeholder="student@university.ac.th"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-extrabold text-[#0f172a]">
              รหัสผ่าน
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-bold text-[#0057E7] hover:underline"
            >
              ลืมรหัสผ่าน?
            </Link>
          </div>
          <input
            type="password"
            name="password"
            required
            className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
            placeholder="รหัสผ่าน"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="brutal-btn brutal-btn-yellow w-full py-3 px-4 rounded-full text-sm font-extrabold mt-2"
        >
          {isLoading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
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
          เข้าสู่ระบบด้วย Google
        </button>
      </div>

      <div className="mt-7 pt-5 border-t border-[#e2e8f0] text-center text-sm text-[#475569]">
        ยังไม่มีบัญชีสมาชิก?{" "}
        <Link
          href="/register"
          className="text-[#0057E7] hover:underline font-extrabold"
        >
          สมัครสมาชิก
        </Link>
      </div>
    </div>
  );
}
