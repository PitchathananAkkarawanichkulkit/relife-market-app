import Link from "next/link";

export default function HomePage() {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-[75vh] text-center space-y-10 px-4 py-12 overflow-hidden">
      {/* Decorative Background Blobs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-200 h-200 bg-indigo-50/50 rounded-full blur-3xl -z-10 pointer-events-none"></div>
      <div className="absolute top-0 right-1/4 w-100 h-100 bg-purple-50/40 rounded-full blur-3xl -z-10 pointer-events-none"></div>

      {/* Badge / Pill */}
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-sm font-medium mb-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <span className="flex h-2 w-2 rounded-full bg-indigo-600"></span>
        แพลตฟอร์มซื้อขายของมือสองแห่งใหม่
      </div>

      <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight text-slate-900 leading-[1.1]">
        ส่งต่อสิ่งดีๆ ให้เพื่อนใน
        <br className="hidden md:block" />
        มหาวิทยาลัย <br className="hidden md:block" />
        <span className="bg-linear-to-r from-indigo-600 via-purple-600 to-blue-500 bg-clip-text text-transparent inline-block mt-2">
          ด้วย ReLife Market
        </span>
      </h1>

      <p className="text-lg md:text-xl text-slate-500 max-w-2xl leading-relaxed">
        ซื้อขายและส่งต่อสินค้ามือสองอย่างปลอดภัย พร้อมผู้ช่วย AI
        ที่ทำให้การลงขายเป็นเรื่องง่ายเพียงไม่กี่คลิก
      </p>

      <div className="flex flex-col sm:flex-row gap-5 mt-10 w-full sm:w-auto">
        <Link
          href="/products"
          className="group px-8 py-4 bg-slate-900 text-white font-semibold rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.2)] hover:-translate-y-1 transition-all duration-300 w-full sm:w-auto flex items-center justify-center gap-2"
        >
          เริ่มค้นหาสินค้า
          <svg
            className="w-5 h-5 group-hover:translate-x-1 transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 8l4 4m0 0l-4 4m4-4H3"
            />
          </svg>
        </Link>
        <Link
          href="/products/create"
          className="px-8 py-4 bg-white text-slate-700 border border-slate-200/80 font-semibold rounded-full shadow-sm hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700 hover:-translate-y-1 transition-all duration-300 w-full sm:w-auto flex items-center justify-center gap-2"
        >
          <span className="animate-pulse">✨</span> ลงขายสินค้าด้วย AI
        </Link>
      </div>
    </div>
  );
}
