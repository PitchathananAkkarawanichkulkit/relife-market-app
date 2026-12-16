import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { extractRelation, FALLBACK_PRODUCT_IMAGE } from "@/lib/utils";
import ReportButton from "./ReportButton";

export default async function ProductDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const supabase = await createClient();

  const [
    {
      data: { user },
    },
    { data: product, error },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("products_tb")
      .select(
        `
        productId,
        userId,
        productTitle,
        productDescription,
        price,
        imageUrl,
        productStatus,
        createdAt,
        categories_tb ( categoryName ),
        pickup_locations_tb ( locationName ),
        users_tb ( userName )
      `
      )
      .eq("productId", params.id)
      .single(),
  ]);

  if (error || !product) {
    notFound();
  }

  const categoryName =
    extractRelation(
      product.categories_tb as unknown as
        | { categoryName?: string }
        | { categoryName?: string }[]
        | null
    )?.categoryName || "ไม่มีหมวดหมู่";
  const locationName =
    extractRelation(
      product.pickup_locations_tb as unknown as
        | { locationName?: string }
        | { locationName?: string }[]
        | null
    )?.locationName || "ไม่ระบุจุดนัดรับ";
  const sellerName =
    extractRelation(
      product.users_tb as unknown as
        | { userName?: string }
        | { userName?: string }[]
        | null
    )?.userName || "ไม่ระบุผู้ขาย";
  const formattedDate = new Date(product.createdAt).toLocaleDateString(
    "th-TH",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  const isOwner = Boolean(user && user.id === product.userId);
  const isSold = product.productStatus === "Sold";

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link
        href="/products"
        className="glass-pill inline-flex items-center text-sm font-medium text-slate-700 hover:text-violet-700 transition-colors gap-1.5 px-4 py-2 rounded-full"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10 19l-7-7m0 0l7-7m-7 7h18"
          />
        </svg>
        กลับไปหน้าสินค้าทั้งหมด
      </Link>

      <div className="glass-panel rounded-[2.25rem] overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* ส่วนรูปภาพสินค้า */}
          <div className="bg-white/30 flex items-center justify-center p-6 sm:p-10 border-b md:border-b-0 md:border-r border-white/60 relative group">
            <Image
              src={product.imageUrl || FALLBACK_PRODUCT_IMAGE}
              alt={product.productTitle}
              width={600}
              height={500}
              priority
              className={`rounded-3xl max-h-125 w-full object-cover border border-white/80 shadow-[0_18px_40px_-14px_rgba(79,70,229,0.28)] group-hover:scale-[1.02] transition-transform duration-500 ease-out ${
                isSold ? "opacity-75 grayscale-25" : ""
              }`}
            />
            {isSold && (
              <span className="absolute top-8 left-8 bg-slate-900/90 text-white text-sm font-bold px-4 py-1.5 rounded-full shadow-md">
                ขายแล้ว
              </span>
            )}
          </div>

          {/* ส่วนรายละเอียดสินค้า */}
          <div className="p-6 sm:p-10 flex flex-col">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
              <div className="flex items-center gap-2">
                <span className="glass-pill text-violet-700 text-xs font-semibold px-3.5 py-1.5 rounded-full">
                  🏷️ {categoryName}
                </span>
                <span
                  className={`text-xs font-semibold px-3.5 py-1.5 rounded-full border border-white/70 ${
                    isSold
                      ? "bg-slate-200/70 text-slate-700"
                      : "bg-teal-400/20 text-teal-800"
                  }`}
                >
                  {isSold ? "ขายแล้ว" : "● พร้อมขาย"}
                </span>
              </div>
              <span className="text-slate-500 text-xs sm:text-sm">
                ลงขายเมื่อ {formattedDate}
              </span>
            </div>

            <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-3 leading-tight">
              {product.productTitle}
            </h1>
            <p className="text-4xl lg:text-5xl font-extrabold bg-linear-to-r from-violet-700 via-indigo-600 to-teal-500 bg-clip-text text-transparent mb-7 tracking-tight">
              {product.price === 0
                ? "ส่งต่อฟรี"
                : `฿${product.price.toLocaleString("th-TH")}`}
            </p>

            <div className="space-y-5 mb-8 grow">
              <div className="glass-card rounded-3xl p-5">
                <h3 className="text-xs font-semibold text-slate-500 mb-2 tracking-wider uppercase">
                  รายละเอียดสินค้า
                </h3>
                <p className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                  {product.productDescription || "ไม่มีรายละเอียดเพิ่มเติม"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="glass-pill rounded-2xl p-4">
                  <h3 className="text-xs font-semibold text-slate-500 mb-1 uppercase">
                    จุดนัดรับ
                  </h3>
                  <p className="text-slate-800 text-sm flex items-center gap-1.5 font-semibold">
                    <span>📍</span> {locationName}
                  </p>
                </div>
                <div className="glass-pill rounded-2xl p-4">
                  <h3 className="text-xs font-semibold text-slate-500 mb-1 uppercase">
                    ผู้ขาย
                  </h3>
                  <p className="text-slate-800 text-sm flex items-center gap-1.5 font-semibold">
                    <span>👤</span> {sellerName}
                  </p>
                </div>
              </div>
            </div>

            {isOwner ? (
              <Link
                href={`/products/edit/${product.productId}`}
                className="glass-btn-secondary w-full text-center py-4 px-5 rounded-full font-bold"
              >
                แก้ไขประกาศสินค้าของคุณ
              </Link>
            ) : isSold ? (
              <div className="glass-pill w-full text-slate-500 text-center py-4 px-5 rounded-full font-bold cursor-not-allowed">
                สินค้านี้ถูกขายไปแล้ว
              </div>
            ) : (
              <>
                <Link
                  href={`/chat/${product.productId}`}
                  className="glass-btn-primary w-full text-center py-4 px-5 rounded-full font-bold flex items-center justify-center gap-2 group"
                >
                  <svg
                    className="w-5 h-5 group-hover:scale-110 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.3}
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                  คุยกับผู้ขายเพื่อตกลงซื้อ
                </Link>

                <ReportButton productId={product.productId} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
