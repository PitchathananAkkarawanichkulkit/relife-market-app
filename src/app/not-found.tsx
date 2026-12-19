import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
      <div className="brutal-panel rounded-3xl p-8 max-w-md w-full space-y-4">
        <div className="w-20 h-20 mx-auto rounded-full bg-[#FFB800] border-2 border-[#0f172a] shadow-[3px_3px_0_#0f172a] text-[#0f172a] flex items-center justify-center text-2xl font-extrabold">
          404
        </div>
        <h2 className="text-xl font-extrabold text-[#0f172a]">
          ไม่พบหน้าที่คุณค้นหา
        </h2>
        <p className="text-[#475569] text-sm">
          สินค้าที่คุณกำลังมองหาอาจถูกขายไปแล้ว หรือลิงก์ไม่ถูกต้อง
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="brutal-btn brutal-btn-blue inline-block px-7 py-2.5 rounded-full font-extrabold text-sm"
          >
            กลับหน้าหลัก
          </Link>
        </div>
      </div>
    </div>
  );
}
