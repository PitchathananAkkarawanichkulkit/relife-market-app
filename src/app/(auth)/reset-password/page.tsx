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
      <div className="max-w-md mx-auto mt-10 brutal-card p-8 rounded-3xl text-center text-sm font-semibold text-[#475569]">
        กำลังตรวจสอบลิงก์รีเซ็ตรหัสผ่าน...
      </div>
    );
  }

  if (!hasSession) {
    return (
      <div className="max-w-md mx-auto mt-10 brutal-card-danger p-7 rounded-3xl text-center space-y-5">
        <div className="w-12 h-12 mx-auto rounded-full bg-[#ef4444] border-2 border-[#0f172a] text-white flex items-center justify-center font-extrabold text-lg">
          !
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-[#0f172a] mb-1.5">
            ลิงก์ไม่ถูกต้องหรือหมดอายุ
          </h1>
          <p className="text-sm text-[#475569]">
            กรุณาขอลิงก์สำหรับตั้งรหัสผ่านใหม่ทางอีเมลอีกครั้ง
          </p>
        </div>
        <div className="flex flex-col gap-2.5 pt-1">
          <Link
            href="/forgot-password"
            className="brutal-btn brutal-btn-blue w-full py-3 px-4 rounded-full text-sm font-extrabold"
          >
            ขอลิงก์รีเซ็ตรหัสผ่านใหม่
          </Link>
          <Link
            href="/login"
            className="brutal-btn brutal-btn-white w-full py-2.5 px-4 rounded-full text-sm font-extrabold"
          >
            กลับไปหน้าเข้าสู่ระบบ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-6 mb-10 brutal-panel p-6 sm:p-8 rounded-3xl">
      <div className="mb-6 flex items-center gap-3">
        <span className="w-10 h-10 rounded-full bg-[#FFB800] border-2 border-[#0f172a] shadow-[2px_2px_0_#0f172a] text-[#0f172a] flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-[#0f172a] tracking-tight">
            ตั้งรหัสผ่านใหม่
          </h1>
          <p className="text-[#475569] text-xs mt-0.5">
            กรอกรหัสผ่านใหม่ที่ต้องการใช้งานสำหรับบัญชีของคุณ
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
            รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)
          </label>
          <input
            type="password"
            name="password"
            required
            minLength={6}
            className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
            placeholder="รหัสผ่านใหม่"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
            ยืนยันรหัสผ่านใหม่
          </label>
          <input
            type="password"
            name="confirmPassword"
            required
            minLength={6}
            className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
            placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="brutal-btn brutal-btn-yellow w-full py-3 px-4 rounded-full text-sm font-extrabold mt-2"
        >
          {isLoading ? "กำลังบันทึกรหัสผ่านใหม่..." : "บันทึกรหัสผ่านใหม่"}
        </button>
      </form>
    </div>
  );
}
