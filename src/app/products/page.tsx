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

  // สร้าง Query สินค้าพร้อมเงื่อนไขค้นหา/กรอง/เรียงลำดับ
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

  // ดึงข้อมูลสินค้า หมวดหมู่ และจุดนัดรับพร้อมกัน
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
    <div className="max-w-7xl mx-auto">
      <div className="mb-8 p-8 rounded-3xl bg-linear-to-br from-indigo-50 via-white to-purple-50 border border-indigo-100/50 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-linear-to-r from-indigo-700 to-purple-700">
              สินค้าทั้งหมด
            </h1>
            <p className="text-slate-500 mt-3 font-medium text-lg">
              เลือกซื้อสินค้ามือสองราคาประหยัดจากเพื่อนๆ ในมหาวิทยาลัย
            </p>
          </div>
          <span className="text-sm font-semibold text-indigo-700 bg-white/80 px-4 py-2 rounded-full border border-indigo-100 w-fit">
            พบ {products.length.toLocaleString("th-TH")} รายการ
          </span>
        </div>
      </div>

      {/* แถบค้นหาและตัวกรองสินค้า */}
      <ProductFilters
        key={`${rawQuery}|${selectedCategory}|${selectedLocation}|${selectedSort}`}
        categories={categories}
        locations={locations}
        initialQuery={rawQuery}
        initialCategory={selectedCategory}
        initialLocation={selectedLocation}
        initialSort={selectedSort}
      />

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
          <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-slate-100 shadow-sm space-y-3">
            <p className="text-lg font-semibold text-slate-700">
              {isFiltered
                ? "ไม่พบสินค้าที่ตรงกับเงื่อนไขการค้นหา"
                : "ไม่พบรายการสินค้าที่พร้อมขาย"}
            </p>
            <p className="text-sm text-slate-500">
              {isFiltered
                ? "ลองเปลี่ยนคำค้นหา หรือล้างตัวกรองเพื่อดูสินค้าทั้งหมด"
                : "เป็นคนแรกที่ลงขายสินค้ามือสองได้เลย!"}
            </p>
            {isFiltered && (
              <div className="pt-2">
                <Link
                  href="/products"
                  className="inline-flex items-center px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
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
