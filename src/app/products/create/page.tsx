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
    <div className="max-w-2xl mx-auto bg-white p-6 md:p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
      <h1 className="text-3xl font-bold text-slate-900 mb-8 tracking-tight flex items-center gap-2">
        <span className="bg-linear-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent">
          ลงขายสินค้าด้วย AI
        </span>{" "}
        ✨
      </h1>

      <div className="space-y-6">
        {/* ส่วนอัปโหลดรูปภาพ */}
        <div className="border-2 border-dashed border-indigo-200 rounded-2xl p-8 text-center bg-indigo-50/50 hover:bg-indigo-50 transition-colors cursor-pointer relative group">
          <input
            type="file"
            accept="image/jpeg, image/png, image/webp"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleImageUpload}
            disabled={isAnalyzing}
          />
          {imagePreview ? (
            <div className="flex flex-col items-center w-full">
              <div className="relative h-48 w-full mb-4">
                <Image
                  src={imagePreview}
                  alt="Preview"
                  fill
                  unoptimized
                  className="object-cover rounded-xl shadow-sm"
                />
              </div>
              <span className="text-indigo-600 font-medium text-sm bg-white px-4 py-1.5 rounded-full shadow-sm border border-indigo-100 group-hover:bg-indigo-50 transition-colors">
                เปลี่ยนรูปภาพ
              </span>
            </div>
          ) : (
            <div className="text-slate-500 flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-indigo-50 mb-2">
                <span className="text-2xl">📸</span>
              </div>
              <div>
                <p className="font-semibold text-lg text-slate-700">
                  อัปโหลดรูปภาพสินค้า
                </p>
                <p className="text-sm mt-1 text-slate-500">
                  ให้ AI ช่วยวิเคราะห์และเขียนรายละเอียดให้คุณ
                </p>
              </div>
            </div>
          )}
        </div>

        {isAnalyzing && (
          <div className="p-4 bg-indigo-50 text-indigo-700 rounded-xl flex items-center gap-3 border border-indigo-100 font-medium">
            <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            กำลังให้ AI ช่วยคิดชื่อและคำอธิบายสินค้า...
          </div>
        )}

        {aiWarning && (
          <div className="p-4 bg-amber-50 text-amber-800 rounded-xl border border-amber-200 text-sm font-medium">
            ⚠️ {aiWarning}
          </div>
        )}

        {/* แบบฟอร์มกรอกข้อมูล */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              ชื่อสินค้า (AI แนะนำ)
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              รายละเอียดสินค้า (AI แนะนำ)
            </label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                ราคา (บาท)
              </label>
              <input
                type="number"
                required
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                หมวดหมู่
              </label>
              <select
                required
                disabled={isLoadingOptions}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all bg-white disabled:bg-slate-50"
              >
                <option value="">
                  {isLoadingOptions
                    ? "กำลังโหลดหมวดหมู่..."
                    : "-- เลือกหมวดหมู่ --"}
                </option>
                {categories.map((cat) => (
                  <option key={cat.categoryId} value={String(cat.categoryId)}>
                    {cat.categoryName}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                จุดนัดรับ (ภายในมหาวิทยาลัย)
              </label>
              <select
                required
                disabled={isLoadingOptions}
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all bg-white disabled:bg-slate-50"
              >
                <option value="">
                  {isLoadingOptions
                    ? "กำลังโหลดจุดนัดรับ..."
                    : "-- เลือกจุดนัดรับ --"}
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
            className="w-full mt-6 bg-slate-900 text-white py-3.5 px-4 rounded-xl font-semibold hover:bg-slate-800 transition-colors disabled:opacity-50 shadow-sm"
          >
            {isSubmitting ? "กำลังบันทึก..." : "ยืนยันการลงขาย"}
          </button>
        </form>
      </div>
    </div>
  );
}
