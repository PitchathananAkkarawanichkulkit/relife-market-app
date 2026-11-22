import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
      <h2 className="text-6xl font-extrabold text-blue-600 mb-4">404</h2>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">ไม่พบหน้าที่คุณค้นหา</h3>
      <p className="text-gray-500 mb-8 max-w-md">
        ขออภัย สินค้าที่คุณกำลังมองหาอาจถูกขายไปแล้ว หรือลิงก์ที่คุณเข้าถึงไม่ถูกต้อง
      </p>
      <Link 
        href="/" 
        className="bg-blue-600 text-white px-6 py-3 rounded-md font-medium hover:bg-blue-700 transition"
      >
        กลับสู่หน้าหลัก
      </Link>
    </div>
  );
}