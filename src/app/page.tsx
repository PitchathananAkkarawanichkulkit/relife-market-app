import Link from "next/link";

export default function HomePage() {
  return (
    <div className="py-4 md:py-8">
      {/* แผ่นกระจกหลัก (Main Liquid Glass Showcase) */}
      <section className="glass-panel rounded-[2.25rem] p-6 sm:p-10 lg:p-14 relative overflow-hidden">
        {/* แถบบนสไตล์กระจก */}
        <div className="flex items-center justify-between mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2.5 glass-pill px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-violet-700">
            <span className="w-2.5 h-2.5 rounded-full bg-linear-to-r from-violet-500 to-teal-400 shadow-sm"></span>
            ReLife Market • ตลาดมือสองมหาวิทยาลัย
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <span className="w-7 h-7 rounded-full glass-pill flex items-center justify-center text-xs text-slate-500">
              ✦
            </span>
            <span className="w-8 h-1 rounded-full bg-white/80"></span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* ฝั่งซ้าย: ข้อความหลักและปุ่ม Primary / Secondary Liquid Glass */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-[1.15]">
              ส่งต่อสิ่งดีๆ ให้เพื่อนใน
              <br />
              มหาวิทยาลัย{" "}
              <span className="bg-linear-to-r from-violet-600 via-indigo-600 to-teal-500 bg-clip-text text-transparent">
                ReLife Market
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              ซื้อขายและส่งต่อสินค้ามือสองอย่างปลอดภัยในรั้วมหาวิทยาลัย
              พร้อมผู้ช่วย AI วิเคราะห์รูปสินค้าและแชทสดแบบเรียลไทม์
            </p>

            {/* ปุ่ม Primary (ม่วง) & Secondary (ฟ้าอมเขียว) อ้างอิง Liquid Glass UI Kit */}
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Link
                href="/products"
                className="glass-btn-primary px-8 py-4 rounded-full font-semibold text-base flex items-center justify-center gap-2.5"
              >
                <span>เริ่มค้นหาสินค้า</span>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.2}
                    d="M17 8l4 4m0 0l-4 4m4-4H3"
                  />
                </svg>
              </Link>

              <Link
                href="/products/create"
                className="glass-btn-secondary px-8 py-4 rounded-full font-semibold text-base flex items-center justify-center gap-2"
              >
                <span>✨</span>
                <span>ลงขายสินค้าด้วย AI</span>
              </Link>
            </div>

            {/* แถบจุดเด่นแบบ Pill กระจกใส */}
            <div className="flex flex-wrap gap-3 pt-4">
              <span className="glass-pill px-4 py-2 rounded-full text-xs sm:text-sm text-slate-700 font-medium inline-flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                นัดรับปลอดภัยในมหาวิทยาลัย
              </span>
              <span className="glass-pill px-4 py-2 rounded-full text-xs sm:text-sm text-slate-700 font-medium inline-flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-violet-500/15 text-violet-600 flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                AI ช่วยคิดชื่อและคำอธิบาย
              </span>
              <span className="glass-pill px-4 py-2 rounded-full text-xs sm:text-sm text-slate-700 font-medium inline-flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-teal-500/15 text-teal-600 flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                Live Chat แจ้งเตือนทันที
              </span>
            </div>
          </div>

          {/* ฝั่งขวา: วิดเจ็ตกระจก Aqua Search & การ์ด Iridescent อ้างอิงจากรูปต้นแบบ */}
          <div className="lg:col-span-5 space-y-5">
            {/* การ์ดค้นหาโทน Aqua -> Lavender */}
            <div className="glass-card-aqua rounded-4xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-2xl bg-white/90 shadow-sm flex items-center justify-center text-xl">
                  🛍️
                </div>
                <span className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-violet-600 text-xs font-bold">
                  ●
                </span>
              </div>

              <form action="/products" method="get" className="flex items-center gap-2.5">
                <input
                  type="text"
                  name="q"
                  placeholder="ค้นหาหนังสือ หอพัก เครื่องใช้ไฟฟ้า..."
                  className="glass-input grow rounded-full px-5 py-3 text-sm placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  aria-label="ค้นหาสินค้า"
                  className="glass-btn-primary w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.4}
                      d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
                    />
                  </svg>
                </button>
              </form>
            </div>

            {/* การ์ดไล่สีรุ้ง Peach -> Violet -> Sky (อ้างอิง Modern Glass UI Design) */}
            <div className="glass-card-iridescent rounded-4xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-700/80">
                  AI Smart Listing
                </span>
                <span className="w-10 h-5 rounded-full glass-pill"></span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  ลงขายของมือสองง่ายขึ้นด้วย AI
                </h2>
                <p className="text-sm text-slate-700/85 mt-1">
                  แค่อัปโหลดรูปภาพ ระบบช่วยคิดชื่อ คำอธิบาย และจัดหมวดหมู่ให้อัตโนมัติ
                </p>
              </div>

              <div className="pt-1">
                <Link
                  href="/products/create"
                  className="glass-btn-soft inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-slate-900"
                >
                  <span>↑</span>
                  <span>เริ่มลงขายสินค้าเลย</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
