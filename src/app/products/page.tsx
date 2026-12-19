import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
import ProductFilters from "@/components/products/ProductFilters";
import { createClient } from "@/lib/supabase/server";
import {
  extractRelation,
  FALLBACK_PRODUCT_IMAGE,
  sanitizeSearchQuery,
} from "@/lib/utils";
import type { Category, PickupLocation } from "@/types";

export const dynamic = "force-dynamic";

interface ProductsPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    location?: string;
    sort?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const rawQuery = typeof params.q === "string" ? params.q.trim() : "";
  const selectedCategory =
    typeof params.category === "string" && /^\d+$/.test(params.category)
      ? params.category
      : "";
  const selectedLocation =
    typeof params.location === "string" && /^\d+$/.test(params.location)
      ? params.location
      : "";
  const selectedSort =
    params.sort === "price_asc" || params.sort === "price_desc"
      ? params.sort
      : "newest";

  const supabase = await createClient();

  let productsQuery = supabase
    .from("products_tb")
    .select(
      `
      productId,
      productTitle,
      price,
      imageUrl,
      categories_tb (categoryName),
      pickup_locations_tb (locationName)
    `
    )
    .eq("productStatus", "Available");

  const safeQuery = sanitizeSearchQuery(rawQuery);
  if (safeQuery) {
    productsQuery = productsQuery.or(
      `productTitle.ilike.%${safeQuery}%,productDescription.ilike.%${safeQuery}%`
    );
  }

  if (selectedCategory) {
    productsQuery = productsQuery.eq("categoryId", Number(selectedCategory));
  }

  if (selectedLocation) {
    productsQuery = productsQuery.eq("locationId", Number(selectedLocation));
  }

  if (selectedSort === "price_asc") {
    productsQuery = productsQuery.order("price", { ascending: true });
  } else if (selectedSort === "price_desc") {
    productsQuery = productsQuery.order("price", { ascending: false });
  } else {
    productsQuery = productsQuery.order("createdAt", { ascending: false });
  }

  const [
    { data: productsData, error: productsError },
    { data: categoriesData },
    { data: locationsData },
  ] = await Promise.all([
    productsQuery,
    supabase
      .from("categories_tb")
      .select("categoryId, categoryName")
      .order("categoryId", { ascending: true }),
    supabase
      .from("pickup_locations_tb")
      .select("locationId, locationName, description")
      .order("locationId", { ascending: true }),
  ]);

  if (productsError) {
    console.error("Failed to fetch products:", productsError);
  }

  const products = productsData || [];
  const categories = (categoriesData || []) as Category[];
  const locations = (locationsData || []) as PickupLocation[];
  const isFiltered = Boolean(rawQuery || selectedCategory || selectedLocation);

  return (
    <div className="space-y-6">
      {/* แบนเนอร์สีน้ำเงินสดสไตล์ CAMPUS MARKET */}
      <section className="brutal-card-blue rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-block brutal-pill-yellow rounded-full px-3.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
            CAMPUS MARKET
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            สินค้าทั้งหมด
          </h1>
          <p className="text-white/90 text-sm sm:text-base">
            เลือกซื้อสินค้ามือสองราคาประหยัดจากเพื่อนๆ ในมหาวิทยาลัย
          </p>
        </div>

        <span className="brutal-pill rounded-full px-5 py-2 text-xs sm:text-sm font-extrabold text-[#0f172a] w-fit shrink-0">
          พบ {products.length} รายการ
        </span>
      </section>

      {/* แถบค้นหาและตัวกรองสินค้าสีเหลืองสด */}
      <ProductFilters
        key={`${rawQuery}|${selectedCategory}|${selectedLocation}|${selectedSort}`}
        categories={categories}
        locations={locations}
        initialQuery={rawQuery}
        initialCategory={selectedCategory}
        initialLocation={selectedLocation}
        initialSort={selectedSort}
      />

      {/* ตารางการ์ดสินค้า */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.length > 0 ? (
          products.map((product) => {
            const categoryRel = extractRelation(
              product.categories_tb as unknown as
                | { categoryName?: string }
                | { categoryName?: string }[]
                | null
            );
            const locationRel = extractRelation(
              product.pickup_locations_tb as unknown as
                | { locationName?: string }
                | { locationName?: string }[]
                | null
            );

            return (
              <ProductCard
                key={product.productId}
                product={{
                  id: String(product.productId),
                  title: product.productTitle,
                  price: product.price,
                  category: categoryRel?.categoryName || "ไม่มีหมวดหมู่",
                  location: locationRel?.locationName || "ไม่ระบุจุดนัดรับ",
                  image: product.imageUrl || FALLBACK_PRODUCT_IMAGE,
                }}
              />
            );
          })
        ) : (
          <div className="col-span-full py-16 text-center brutal-card rounded-3xl space-y-2.5 px-6">
            <p className="text-lg font-extrabold text-[#0f172a]">
              {isFiltered
                ? "ไม่พบสินค้าที่ตรงกับเงื่อนไขการค้นหา"
                : "ยังไม่มีรายการสินค้าที่พร้อมขาย"}
            </p>
            <p className="text-sm text-[#475569]">
              {isFiltered
                ? "ลองเปลี่ยนคำค้นหา หรือล้างตัวกรองเพื่อดูสินค้าทั้งหมด"
                : "เริ่มต้นลงขายสินค้ามือสองชิ้นแรกได้เลย"}
            </p>
            {isFiltered && (
              <div className="pt-2">
                <Link
                  href="/products"
                  className="brutal-btn brutal-btn-yellow inline-flex items-center px-6 py-2.5 text-sm font-extrabold rounded-full"
                >
                  ดูสินค้าทั้งหมด
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
