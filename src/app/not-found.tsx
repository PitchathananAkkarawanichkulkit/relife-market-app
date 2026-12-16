import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[55vh] text-center px-4">
      <div className="glass-panel rounded-[2.25rem] p-8 sm:p-12 max-w-md w-full flex flex-col items-center">
        <h2 className="text-6xl font-extrabold bg-linear-to-r from-violet-700 via-indigo-600 to-teal-500 bg-clip-text text-transparent mb-3">
          404
        </h2>
        <h3 className="text-2xl font-bold text-slate-900 mb-2">
          ไม่พบหน้าที่คุณค้นหา
        </h3>
        <p className="text-slate-600 mb-8 text-sm">
          ขออภัย สินค้าที่คุณกำลังมองหาอาจถูกขายไปแล้ว หรือลิงก์ที่คุณเข้าถึงไม่ถูกต้อง
        </p>
        <Link
          href="/"
          className="glass-btn-primary px-7 py-3 rounded-full font-semibold text-sm"
        >
          กลับสู่หน้าหลัก
        </Link>
      </div>
    </div>
  );
}
