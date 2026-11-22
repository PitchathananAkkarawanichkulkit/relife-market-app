import type { Category } from "@/types";

export const FALLBACK_PRODUCT_IMAGE = "/no-image.svg";

/**
 * จัดรูปแบบราคาเป็นสกุลเงินบาท
 */
export function formatPrice(price: number): string {
  return `฿${Number(price || 0).toLocaleString("th-TH")}`;
}

/**
 * จัดรูปแบบวันที่เป็นภาษาไทย
 */
export function formatThaiDate(
  dateStr?: string | null,
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
  }
): string {
  if (!dateStr) return "ไม่ระบุ";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "ไม่ระบุ";
  return date.toLocaleDateString("th-TH", options);
}

/**
 * ดึงข้อมูลจากความสัมพันธ์ของ Supabase ที่อาจคืนค่าเป็น Object เดี่ยวหรือ Array
 */
export function extractRelation<T>(
  relation: T | T[] | null | undefined
): T | null {
  if (!relation) return null;
  if (Array.isArray(relation)) {
    return relation[0] ?? null;
  }
  return relation;
}

/**
 * จับคู่ชื่อหมวดหมู่ที่ AI แนะนำกับรายการหมวดหมู่จริงจากฐานข้อมูล
 */
export function matchCategoryId(
  suggestedCategory: string | null | undefined,
  categories: Category[]
): string {
  if (!suggestedCategory || categories.length === 0) return "";

  const normalized = suggestedCategory.trim().toLowerCase();

  // 1. ตรงกันแบบเป๊ะๆ
  const exactMatch = categories.find(
    (c) => c.categoryName.trim().toLowerCase() === normalized
  );
  if (exactMatch) return String(exactMatch.categoryId);

  // 2. ชื่อหมวดหมู่มีคำที่ซ้อนทับกัน
  const partialMatch = categories.find((c) => {
    const name = c.categoryName.trim().toLowerCase();
    return name.includes(normalized) || normalized.includes(name);
  });
  if (partialMatch) return String(partialMatch.categoryId);

  // 3. เทียบด้วยกลุ่มคำสำคัญทั่วไป
  const keywordGroups = [
    ["หนังสือ", "ตำรา", "สรุป", "ชีท"],
    ["แต่งกาย", "เสื้อ", "กางเกง", "กระโปรง", "รองเท้า", "ชุดนักศึกษา"],
    ["ไฟฟ้า", "อิเล็กทรอนิกส์", "ไอที", "มือถือ", "โน้ตบุ๊ก", "หูฟัง"],
    ["หอพัก", "เฟอร์นิเจอร์", "ของใช้"],
    ["การเรียน", "เครื่องเขียน", "อุปกรณ์เรียน"],
    ["อื่นๆ", "อื่น ๆ"],
  ];

  for (const group of keywordGroups) {
    if (group.some((kw) => normalized.includes(kw))) {
      const groupMatch = categories.find((c) => {
        const name = c.categoryName.toLowerCase();
        return group.some((kw) => name.includes(kw));
      });
      if (groupMatch) return String(groupMatch.categoryId);
    }
  }

  return "";
}

/**
 * ล้างอักขระพิเศษออกจากคำค้นหาก่อนส่งเข้า PostgREST `.or()` filter
 */
export function sanitizeSearchQuery(rawQuery: string): string {
  return rawQuery.replace(/[,()%*]/g, " ").trim();
}
