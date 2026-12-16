"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { updatePassword } from "../actions";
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

export default function ResetPasswordPage() {
  const [isChecking, setIsChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // ตรวจสอบว่าเข้ามาจากลิงก์รีเซ็ตรหัสผ่านที่มี Session ถูกต้องหรือไม่
  useEffect(() => {
    let isMounted = true;
    const supabase = createClient();

    const checkSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (isMounted) {
          setHasSession(Boolean(session));
          setIsChecking(false);
        }
      } catch {
        if (isMounted) {
          setHasSession(false);
          setIsChecking(false);
        }
      }
    };

    void checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      if (event === "PASSWORD_RECOVERY" || session) {
        setHasSession(true);
        setIsChecking(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password.length < 6) {
      setErrorMsg("รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("รหัสผ่านทั้งสองช่องไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง");
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      const result = await updatePassword(formData);
      if (result?.error) {
        setErrorMsg(result.error);
        setIsLoading(false);
      }
    } catch (err) {
      if (isNextRedirectError(err)) {
        return;
      }
      console.error("Reset password submit error:", err);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน กรุณาลองใหม่อีกครั้ง"
      );
      setIsLoading(false);
    }
  };

  if (isChecking) {
    return (
      <div className="max-w-md mx-auto mt-12 glass-panel p-10 rounded-[2.25rem] text-center text-slate-600">
        กำลังตรวจสอบลิงก์รีเซ็ตรหัสผ่าน...
      </div>
    );
  }

  if (!hasSession) {
    return (
      <div className="max-w-md mx-auto mt-12 glass-panel p-8 sm:p-10 rounded-[2.25rem] text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-full bg-rose-500/15 text-rose-600 flex items-center justify-center text-2xl border border-white/70">
          ⚠️
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            ลิงก์ไม่ถูกต้องหรือหมดอายุ
          </h1>
          <p className="text-sm text-slate-600">
            กรุณาขอลิงก์สำหรับตั้งรหัสผ่านใหม่ทางอีเมลอีกครั้ง
          </p>
        </div>
        <div className="flex flex-col gap-3 pt-2">
          <Link
            href="/forgot-password"
            className="glass-btn-primary w-full py-3.5 px-5 rounded-full font-semibold text-sm"
          >
            ขอลิงก์รีเซ็ตรหัสผ่านใหม่
          </Link>
          <Link
            href="/login"
            className="glass-btn-soft w-full py-3 px-5 rounded-full font-semibold text-sm text-slate-700"
          >
            กลับไปหน้าเข้าสู่ระบบ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-10 mb-12 glass-panel p-8 sm:p-10 rounded-[2.25rem]">
      <div className="text-center mb-8">
        <span className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold text-teal-700 mb-3">
          🔒 Set New Password
        </span>
        <h1 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">
          ตั้งรหัสผ่านใหม่
        </h1>
        <p className="text-slate-600 text-sm">
          กรอกรหัสผ่านใหม่ที่คุณต้องการใช้สำหรับบัญชีของคุณ
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3.5 bg-rose-500/15 text-rose-700 border border-rose-300/60 text-sm rounded-2xl text-center font-medium">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)
          </label>
          <input
            type="password"
            name="password"
            required
            minLength={6}
            className="glass-input w-full px-5 py-3 rounded-full text-sm"
            placeholder="รหัสผ่านใหม่"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            ยืนยันรหัสผ่านใหม่
          </label>
          <input
            type="password"
            name="confirmPassword"
            required
            minLength={6}
            className="glass-input w-full px-5 py-3 rounded-full text-sm"
            placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="glass-btn-primary w-full py-3.5 px-5 rounded-full font-semibold disabled:opacity-50 mt-2"
        >
          {isLoading ? "กำลังบันทึกรหัสผ่านใหม่..." : "บันทึกรหัสผ่านใหม่"}
        </button>
      </form>
    </div>
  );
}
