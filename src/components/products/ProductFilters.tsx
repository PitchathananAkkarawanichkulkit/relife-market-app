"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Category, PickupLocation } from "@/types";

interface ProductFiltersProps {
  categories: Category[];
  locations: PickupLocation[];
  initialQuery: string;
  initialCategory: string;
  initialLocation: string;
  initialSort: string;
}

export default function ProductFilters({
  categories,
  locations,
  initialQuery,
  initialCategory,
  initialLocation,
  initialSort,
}: ProductFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [location, setLocation] = useState(initialLocation);
  const [sort, setSort] = useState(initialSort);

  const hasActiveFilters = Boolean(
    initialQuery ||
    initialCategory ||
    initialLocation ||
    (initialSort && initialSort !== "newest")
  );

  const applyFilters = (next: {
    q: string;
    category: string;
    location: string;
    sort: string;
  }) => {
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.category) params.set("category", next.category);
    if (next.location) params.set("location", next.location);
    if (next.sort && next.sort !== "newest") params.set("sort", next.sort);

    const queryString = params.toString();
    startTransition(() => {
      router.push(queryString ? `/products?${queryString}` : "/products");
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters({ q: query, category, location, sort });
  };

  const handleReset = () => {
    setQuery("");
    setCategory("");
    setLocation("");
    setSort("newest");
    startTransition(() => {
      router.push("/products");
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/90 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm mb-8 space-y-4"
    >
      <div className="flex flex-col md:flex-row gap-3">
        {/* ช่องค้นหาชื่อหรือรายละเอียดสินค้า */}
        <div className="relative grow">
          <svg
            className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
            />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อสินค้า หรือรายละเอียด..."
            className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-60 shrink-0"
        >
          {isPending ? "กำลังค้นหา..." : "ค้นหา"}
        </button>
      </div>

      {/* ตัวกรองหมวดหมู่ จุดนัดรับ และเรียงลำดับ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
        <select
          aria-label="กรองตามหมวดหมู่"
          value={category}
          onChange={(e) => {
            const val = e.target.value;
            setCategory(val);
            applyFilters({ q: query, category: val, location, sort });
          }}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
        >
          <option value="">หมวดหมู่ทั้งหมด</option>
          {categories.map((cat) => (
            <option key={cat.categoryId} value={String(cat.categoryId)}>
              {cat.categoryName}
            </option>
          ))}
        </select>

        <select
          aria-label="กรองตามจุดนัดรับ"
          value={location}
          onChange={(e) => {
            const val = e.target.value;
            setLocation(val);
            applyFilters({ q: query, category, location: val, sort });
          }}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
        >
          <option value="">จุดนัดรับทั้งหมด</option>
          {locations.map((loc) => (
            <option key={loc.locationId} value={String(loc.locationId)}>
              {loc.locationName}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <select
            aria-label="เรียงลำดับสินค้า"
            value={sort}
            onChange={(e) => {
              const val = e.target.value;
              setSort(val);
              applyFilters({ q: query, category, location, sort: val });
            }}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
          >
            <option value="newest">เรียงตาม: ลงขายล่าสุด</option>
            <option value="price_asc">เรียงตาม: ราคาต่ำ → สูง</option>
            <option value="price_desc">เรียงตาม: ราคาสูง → ต่ำ</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              disabled={isPending}
              className="px-3.5 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
            >
              ล้างค่า
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
