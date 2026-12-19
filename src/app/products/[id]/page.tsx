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
    <div className="max-w-5xl mx-auto space-y-5">
      <Link
        href="/products"
        className="brutal-btn-sm brutal-btn-white inline-flex items-center text-sm font-bold gap-1.5 px-4 py-2 rounded-full"
      >
        <span aria-hidden="true">&larr;</span>
        กลับไปหน้าสินค้าทั้งหมด
      </Link>

      <div className="brutal-panel rounded-3xl p-5 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {/* ส่วนรูปภาพสินค้า */}
          <div className="rounded-3xl bg-[#f8fafc] border-2 border-[#0f172a] flex items-center justify-center p-4 relative overflow-hidden">
            <Image
              src={product.imageUrl || FALLBACK_PRODUCT_IMAGE}
              alt={product.productTitle}
              width={600}
              height={500}
              priority
              className={`rounded-2xl max-h-120 w-full object-cover ${
                isSold ? "opacity-70 grayscale-25" : ""
              }`}
            />
            {isSold && (
              <span className="absolute top-6 left-6 bg-[#0f172a] text-white border-2 border-white text-xs font-extrabold px-4 py-1.5 rounded-full">
                ขายแล้ว
              </span>
            )}
          </div>

          {/* ส่วนรายละเอียดสินค้า */}
          <div className="flex flex-col">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="brutal-pill text-[#0057E7] font-extrabold px-3 py-1 rounded-full">
                  {categoryName}
                </span>
                <span
                  className={`font-extrabold px-3 py-1 rounded-full inline-flex items-center gap-1.5 ${
                    isSold
                      ? "bg-[#e2e8f0] text-[#475569]"
                      : "status-available-pill"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isSold ? "bg-[#64748b]" : "bg-[#0d9488]"
                    }`}
                  ></span>
                  {isSold ? "ขายแล้ว" : "พร้อมขาย"}
                </span>
              </div>
              <span className="text-[#64748b] font-medium">{formattedDate}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] mb-2 leading-snug">
              {product.productTitle}
            </h1>
            <p className="text-3xl font-extrabold text-brand-gradient mb-6 tracking-tight">
              {product.price === 0
                ? "ส่งต่อฟรี"
                : `฿${product.price.toLocaleString("th-TH")}`}
            </p>

            <div className="space-y-4 mb-7 grow">
              <div className="bg-[#f8fafc] border-2 border-[#0f172a] rounded-2xl p-4">
                <h3 className="text-xs font-extrabold text-[#475569] mb-1.5 uppercase tracking-wider">
                  รายละเอียดสินค้า
                </h3>
                <p className="text-[#0f172a] text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                  {product.productDescription || "ไม่มีรายละเอียดเพิ่มเติม"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#fffbeb] border-2 border-[#0f172a] rounded-2xl p-3.5">
                  <h3 className="text-[11px] font-extrabold text-[#475569] mb-1 uppercase">
                    จุดนัดรับ
                  </h3>
                  <p className="text-[#0f172a] text-sm font-extrabold">
                    {locationName}
                  </p>
                </div>
                <div className="bg-[#eff6ff] border-2 border-[#0f172a] rounded-2xl p-3.5">
                  <h3 className="text-[11px] font-extrabold text-[#475569] mb-1 uppercase">
                    ผู้ขาย
                  </h3>
                  <p className="text-[#0f172a] text-sm font-extrabold">
                    {sellerName}
                  </p>
                </div>
              </div>
            </div>

            {isOwner ? (
              <Link
                href={`/products/edit/${product.productId}`}
                className="brutal-btn brutal-btn-yellow w-full text-center py-3.5 px-4 rounded-full text-sm font-extrabold"
              >
                แก้ไขประกาศสินค้าของคุณ
              </Link>
            ) : isSold ? (
              <div className="bg-[#e2e8f0] border-2 border-[#0f172a] text-[#475569] text-center py-3.5 px-4 rounded-full text-sm font-extrabold cursor-not-allowed">
                สินค้านี้ถูกขายไปแล้ว
              </div>
            ) : (
              <>
                <Link
                  href={`/chat/${product.productId}`}
                  className="brutal-btn brutal-btn-blue w-full text-center py-3.5 px-4 rounded-full text-sm sm:text-base font-extrabold flex items-center justify-center gap-2"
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
                      strokeWidth={2.2}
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
