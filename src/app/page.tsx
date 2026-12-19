import Link from "next/link";

const QUICK_TAGS = [
  { label: "#หนังสือเรียน", query: "หนังสือเรียน" },
  { label: "#ของใช้หอพัก", query: "ของใช้หอพัก" },
  { label: "#ไอแพด", query: "ไอแพด" },
  { label: "#เครื่องคิดเลข", query: "เครื่องคิดเลข" },
];

export default function HomePage() {
  return (
    <div className="py-2 sm:py-4">
      <section className="brutal-panel rounded-3xl p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* ฝั่งซ้าย: ข้อความหลัก + ปุ่ม CTA + จุดเด่น 3 ข้อ */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 brutal-pill rounded-full px-4 py-1.5 text-xs font-extrabold text-[#0f172a]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] border border-[#0f172a]"></span>
              <span>ReLife Market • ตลาดนัดเด็ก ม.</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0f172a] leading-[1.18]">
              <span className="block">ส่งต่อสิ่งดีๆ ให้เพื่อนใน</span>
              <span className="block mt-1">มหาวิทยาลัย</span>
              <span className="inline-block bg-[#FFB800] border-2 border-[#0f172a] rounded-2xl px-4 py-1 shadow-[4px_4px_0_#0f172a] mt-3">
                ReLife Market
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl">
              ซื้อขายและส่งต่อสินค้ามือสองอย่างปลอดภัยในรั้วมหาวิทยาลัย
              มีระบบช่วยตั้งโพสต์ไวและแชทสดคุยต่อรองราคาได้ทันที
            </p>

            {/* ปุ่มหลัก 2 ปุ่ม */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/products"
                className="brutal-btn brutal-btn-yellow px-7 py-3 rounded-full text-sm sm:text-base font-extrabold inline-flex items-center gap-2"
              >
                <span>เริ่มค้นหาสินค้า</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>

              <Link
                href="/products/create"
                className="brutal-btn brutal-btn-blue px-7 py-3 rounded-full text-sm sm:text-base font-extrabold inline-flex items-center gap-1.5"
              >
                <span>+</span>
                <span>ลงขายสินค้า</span>
              </Link>
            </div>

            {/* ป้ายจุดเด่น 3 ข้อด้านล่าง */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <span className="brutal-pill rounded-full px-3.5 py-1.5 text-xs font-bold inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]"></span>
                นัดรับปลอดภัยในมหาลัย
              </span>
              <span className="brutal-pill rounded-full px-3.5 py-1.5 text-xs font-bold inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0057E7]"></span>
                ลงขายไว ช่วยคิดแคปชัน
              </span>
              <span className="brutal-pill rounded-full px-3.5 py-1.5 text-xs font-bold inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800]"></span>
                แชทสดแจ้งเตือนทันที
              </span>
            </div>
          </div>

          {/* ฝั่งขวา: การ์ดค้นหาด่วน (เหลือง) + การ์ด Smart Listing (น้ำเงิน) */}
          <div className="lg:col-span-5 space-y-5">
            {/* การ์ดสีเหลือง: QUICK SEARCH */}
            <div className="brutal-card-yellow rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-white border-2 border-[#0f172a] flex items-center justify-center shrink-0">
                    <svg
                      className="w-4 h-4 text-[#0057E7]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
                      />
                    </svg>
                  </span>
                  <h2 className="text-sm sm:text-base font-extrabold text-[#0f172a]">
                    ค้นหาของมือสอง
                  </h2>
                </div>
                <span className="bg-white border-2 border-[#0f172a] rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                  QUICK SEARCH
                </span>
              </div>

              <form
                action="/products"
                method="get"
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  name="q"
                  placeholder="ค้นหาหนังสือ, ของใช้หอพัก, ไอแพด..."
                  className="brutal-input grow px-4 py-2.5 rounded-full text-sm"
                />
                <button
                  type="submit"
                  aria-label="ค้นหาสินค้า"
                  className="w-11 h-11 rounded-full brutal-btn-sm brutal-btn-blue flex items-center justify-center shrink-0 font-extrabold text-base"
                >
                  &rarr;
                </button>
              </form>

              <div className="flex flex-wrap gap-2">
                {QUICK_TAGS.map((tag) => (
                  <Link
                    key={tag.query}
                    href={`/products?q=${encodeURIComponent(tag.query)}`}
                    className="bg-white border-2 border-[#0f172a] hover:bg-[#f8fafc] rounded-full px-3 py-1 text-[11px] font-bold text-[#0f172a] transition-transform hover:-translate-y-0.5"
                  >
                    {tag.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* การ์ดสีน้ำเงิน: SMART LISTING */}
            <div className="brutal-card-blue rounded-3xl p-5 sm:p-6 space-y-3.5">
              <span className="inline-block brutal-pill-yellow rounded-full px-3.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                SMART LISTING
              </span>

              <h2 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                ลงขายของมือสองง่ายขึ้นในคลิกเดียว
              </h2>

              <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                แค่อัปโหลดรูปภาพ ระบบช่วยคิดชื่อ คำอธิบาย และจัดหมวดหมู่สินค้าให้อัตโนมัติ
              </p>

              <div className="pt-1">
                <Link
                  href="/products/create"
                  className="brutal-btn-sm brutal-btn-white inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold"
                >
                  <span aria-hidden="true">&uarr;</span>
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
