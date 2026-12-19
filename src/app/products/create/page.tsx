"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { matchCategoryId } from "@/lib/utils";
import type { Category, PickupLocation } from "@/types";

export default function CreateProductPage() {
  const router = useRouter();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);

  // รายการหมวดหมู่และจุดนัดรับจากฐานข้อมูล
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<PickupLocation[]>([]);
  const [aiWarning, setAiWarning] = useState("");

  // State สำหรับเก็บข้อมูลสินค้า
  const [imageUrl, setImageUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [locationId, setLocationId] = useState("");

  // ดึงหมวดหมู่และจุดนัดรับจากฐานข้อมูล
  useEffect(() => {
    let isMounted = true;

    const fetchOptions = async () => {
      try {
        const supabase = createClient();
        const [{ data: categoriesData }, { data: locationsData }] =
          await Promise.all([
            supabase
              .from("categories_tb")
              .select("categoryId, categoryName")
              .order("categoryId", { ascending: true }),
            supabase
              .from("pickup_locations_tb")
              .select("locationId, locationName, description")
              .order("locationId", { ascending: true }),
          ]);

        if (!isMounted) return;
        setCategories((categoriesData || []) as Category[]);
        setLocations((locationsData || []) as PickupLocation[]);
      } catch (err) {
        console.error("Error fetching form options:", err);
      } finally {
        if (isMounted) setIsLoadingOptions(false);
      }
    };

    fetchOptions();
    return () => {
      isMounted = false;
    };
  }, []);

  // คืนหน่วยความจำ Object URL เมื่อเปลี่ยนรูปหรือออกจากหน้า
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // บีบอัด/ย่อขนาดรูปภาพฝั่ง Client เพื่อให้อัปโหลดและให้ AI วิเคราะห์ได้เร็วขึ้น (ลดปัญหา timeout / fetch failed)
  const compressImageForUpload = async (file: File): Promise<File> => {
    try {
      const bitmap = await createImageBitmap(file);
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      const targetW = Math.round(bitmap.width * scale);
      const targetH = Math.round(bitmap.height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        bitmap.close();
        return file;
      }

      ctx.drawImage(bitmap, 0, 0, targetW, targetH);
      bitmap.close();

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.82)
      );

      if (!blob || blob.size >= file.size) {
        return file;
      }

      const baseName = file.name.replace(/\.[^.]+$/, "");
      return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
    } catch {
      return file;
    }
  };

  // 1. ฟังก์ชันอัปโหลดภาพและส่งให้ AI วิเคราะห์
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("ขนาดไฟล์ใหญ่เกินไป กรุณาอัปโหลดรูปภาพขนาดไม่เกิน 10MB");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setAiWarning("");
    setIsAnalyzing(true);

    try {
      const processedFile = await compressImageForUpload(file);
      if (processedFile.size > 4 * 1024 * 1024) {
        alert("ขนาดไฟล์หลังบีบอัดยังใหญ่เกิน 4MB กรุณาเลือกรูปที่เล็กลง");
        return;
      }

      const formData = new FormData();
      formData.append("image", processedFile);

      const response = await fetch("/api/analyze-image", {
        method: "POST",
        body: formData,
        signal: AbortSignal.timeout(45000),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "เกิดข้อผิดพลาดในการวิเคราะห์ภาพ");
      }

      if (data.imageUrl) {
        setImageUrl(data.imageUrl);
      }

      if (data.warning) {
        setAiWarning(data.warning);
      }

      if (data.aiData) {
        setTitle(data.aiData.title || "");
        setDescription(data.aiData.description || "");

        const matchedId = matchCategoryId(data.aiData.category, categories);
        if (matchedId) {
          setCategoryId(matchedId);
        }
      }
    } catch (error: unknown) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "เกิดข้อผิดพลาดในการวิเคราะห์รูปภาพ"
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 2. ฟังก์ชันบันทึกข้อมูลลง Database
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl) {
      alert("กรุณาอัปโหลดรูปภาพสินค้าก่อนลงขาย");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        alert("กรุณาเข้าสู่ระบบก่อนลงขายสินค้า");
        router.push("/login");
        return;
      }

      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productTitle: title,
          productDescription: description,
          price,
          categoryId,
          locationId,
          imageUrl,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "ไม่สามารถบันทึกสินค้าได้");
      }

      alert("ลงขายสินค้าสำเร็จ!");
      router.push("/my-listings");
    } catch (error: unknown) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "เกิดข้อผิดพลาดในการบันทึกข้อมูล"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <section className="brutal-card-blue rounded-3xl p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-block brutal-pill-yellow rounded-full px-3.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
            SMART LISTING
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            ลงขายสินค้าใหม่
          </h1>
          <p className="text-xs sm:text-sm text-white/90">
            อัปโหลดรูปสินค้า ระบบ AI จะช่วยร่างชื่อและคำอธิบายให้ทันที
          </p>
        </div>
      </section>

      <div className="brutal-panel p-6 sm:p-8 rounded-3xl space-y-6">
        {/* ส่วนอัปโหลดรูปภาพ */}
        <div className="border-2 border-dashed border-[#0f172a] rounded-3xl p-6 sm:p-8 text-center bg-[#fffbeb] hover:bg-[#fef3c7] transition-colors cursor-pointer relative">
          <input
            type="file"
            accept="image/jpeg, image/png, image/webp"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleImageUpload}
            disabled={isAnalyzing}
          />
          {imagePreview ? (
            <div className="flex flex-col items-center w-full">
              <div className="relative h-56 w-full mb-3.5">
                <Image
                  src={imagePreview}
                  alt="Preview"
                  fill
                  unoptimized
                  className="object-cover rounded-2xl border-2 border-[#0f172a]"
                />
              </div>
              <span className="brutal-btn-sm brutal-btn-white text-xs font-extrabold px-4 py-1.5 rounded-full">
                เปลี่ยนรูปภาพ
              </span>
            </div>
          ) : (
            <div className="text-[#475569] flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-[#FFB800] border-2 border-[#0f172a] shadow-[3px_3px_0_#0f172a] text-[#0f172a] flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <p className="font-extrabold text-sm text-[#0f172a]">
                  คลิกเพื่ออัปโหลดรูปภาพสินค้า
                </p>
                <p className="text-xs mt-0.5 text-[#64748b]">
                  รองรับ JPG, PNG, WEBP
                </p>
              </div>
            </div>
          )}
        </div>

        {isAnalyzing && (
          <div className="p-3.5 bg-[#eff6ff] border-2 border-[#0f172a] text-[#0057E7] rounded-2xl flex items-center gap-3 text-sm font-extrabold">
            <div className="w-4 h-4 border-2 border-[#0057E7] border-t-transparent rounded-full animate-spin shrink-0"></div>
            <span>กำลังวิเคราะห์รูปภาพและร่างข้อมูลสินค้า...</span>
          </div>
        )}

        {aiWarning && (
          <div className="p-3.5 bg-[#fffbeb] text-[#92400e] rounded-2xl border-2 border-[#0f172a] text-xs sm:text-sm font-semibold">
            {aiWarning}
          </div>
        )}

        {/* แบบฟอร์มกรอกข้อมูล */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
              ชื่อสินค้า
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
              รายละเอียดสินค้า
            </label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="brutal-input w-full px-4 py-3 rounded-2xl text-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
                ราคา (บาท)
              </label>
              <input
                type="number"
                required
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
                หมวดหมู่
              </label>
              <select
                required
                disabled={isLoadingOptions}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="brutal-input w-full px-4 py-2.5 rounded-full text-sm disabled:opacity-60"
              >
                <option value="">
                  {isLoadingOptions
                    ? "กำลังโหลดหมวดหมู่..."
                    : "เลือกหมวดหมู่"}
                </option>
                {categories.map((cat) => (
                  <option key={cat.categoryId} value={String(cat.categoryId)}>
                    {cat.categoryName}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
                จุดนัดรับภายในมหาวิทยาลัย
              </label>
              <select
                required
                disabled={isLoadingOptions}
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="brutal-input w-full px-4 py-2.5 rounded-full text-sm disabled:opacity-60"
              >
                <option value="">
                  {isLoadingOptions
                    ? "กำลังโหลดจุดนัดรับ..."
                    : "เลือกจุดนัดรับ"}
                </option>
                {locations.map((loc) => (
                  <option key={loc.locationId} value={String(loc.locationId)}>
                    {loc.locationName}
                    {loc.description ? ` — ${loc.description}` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || isAnalyzing || isLoadingOptions}
            className="brutal-btn brutal-btn-yellow w-full mt-2 py-3.5 px-4 rounded-full text-sm sm:text-base font-extrabold"
          >
            {isSubmitting ? "กำลังบันทึก..." : "ยืนยันการลงขาย"}
          </button>
        </form>
      </div>
    </div>
  );
}
