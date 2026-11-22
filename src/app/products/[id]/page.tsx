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
        className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors gap-1.5"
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

      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* ส่วนรูปภาพสินค้า */}
          <div className="bg-slate-50 flex items-center justify-center p-8 md:p-12 border-b md:border-b-0 md:border-r border-slate-100 relative group">
            <Image
              src={product.imageUrl || FALLBACK_PRODUCT_IMAGE}
              alt={product.productTitle}
              width={600}
              height={500}
              priority
              className={`rounded-2xl max-h-125 w-full object-cover shadow-[0_8px_30px_rgb(0,0,0,0.12)] group-hover:scale-105 transition-transform duration-700 ease-out ${
                isSold ? "opacity-75 grayscale-25" : ""
              }`}
            />
            {isSold && (
              <span className="absolute top-6 left-6 bg-slate-900/90 text-white text-sm font-bold px-4 py-1.5 rounded-full shadow-md">
                ขายแล้ว
              </span>
            )}
          </div>

          {/* ส่วนรายละเอียดสินค้า */}
          <div className="p-8 md:p-12 flex flex-col">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
              <div className="flex items-center gap-2">
                <span className="bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-100">
                  {categoryName}
                </span>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    isSold
                      ? "bg-slate-100 text-slate-600"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                  }`}
                >
                  {isSold ? "ขายแล้ว" : "พร้อมขาย"}
                </span>
              </div>
              <span className="text-slate-400 text-sm">
                ลงขายเมื่อ {formattedDate}
              </span>
            </div>

            <h1 className="text-3xl lg:text-4xl font-black text-slate-900 mb-4 leading-tight">
              {product.productTitle}
            </h1>
            <p className="text-4xl lg:text-5xl font-black text-transparent bg-clip-text bg-linear-to-r from-indigo-600 to-purple-600 mb-8 tracking-tight">
              ฿{product.price.toLocaleString()}
            </p>

            <div className="space-y-6 mb-10 grow">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2 tracking-wide uppercase">
                  รายละเอียด
                </h3>
                <p className="text-slate-600 text-base leading-relaxed whitespace-pre-wrap">
                  {product.productDescription || "ไม่มีรายละเอียดเพิ่มเติม"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-1.5 tracking-wide uppercase">
                    จุดนัดรับ
                  </h3>
                  <p className="text-slate-600 text-sm flex items-center gap-1.5 font-medium">
                    <span className="text-lg">📍</span> {locationName}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-1.5 tracking-wide uppercase">
                    ผู้ขาย
                  </h3>
                  <p className="text-slate-600 text-sm flex items-center gap-1.5 font-medium">
                    <span className="text-lg">👤</span> {sellerName}
                  </p>
                </div>
              </div>
            </div>

            {isOwner ? (
              <Link
                href={`/products/edit/${product.productId}`}
                className="w-full bg-slate-900 text-white text-center py-4 px-4 rounded-2xl font-bold hover:bg-slate-800 transition-colors"
              >
                แก้ไขประกาศสินค้าของคุณ
              </Link>
            ) : isSold ? (
              <div className="w-full bg-slate-100 text-slate-500 text-center py-4 px-4 rounded-2xl font-bold cursor-not-allowed">
                สินค้านี้ถูกขายไปแล้ว
              </div>
            ) : (
              <>
                <Link
                  href={`/chat/${product.productId}`}
                  className="w-full bg-linear-to-r from-indigo-600 to-purple-600 text-white text-center py-4 px-4 rounded-2xl font-bold hover:shadow-[0_10px_20px_rgba(99,102,241,0.3)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2 group"
                >
                  <svg
                    className="w-6 h-6 group-hover:scale-110 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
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
