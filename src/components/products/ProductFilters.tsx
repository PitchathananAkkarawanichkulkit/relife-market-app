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
      className="glass-card-aqua p-4 sm:p-5 rounded-4xl mb-8 space-y-4"
    >
      <div className="flex flex-col sm:flex-row gap-3">
        {/* ช่องค้นหา Pill ขาวขุ่นอ้างอิง Search projects... */}
        <div className="relative grow">
          <svg
            className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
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
            className="glass-input w-full pl-12 pr-5 py-3 rounded-full text-sm placeholder:text-slate-400"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="glass-btn-primary px-7 py-3 text-sm font-semibold rounded-full disabled:opacity-60 shrink-0"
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
          className="glass-input w-full px-4 py-2.5 rounded-full text-sm text-slate-700"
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
          className="glass-input w-full px-4 py-2.5 rounded-full text-sm text-slate-700"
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
            className="glass-input w-full px-4 py-2.5 rounded-full text-sm text-slate-700"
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
              className="glass-btn-soft px-4 py-2.5 text-sm font-medium text-slate-700 rounded-full whitespace-nowrap"
            >
              ล้างค่า
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
