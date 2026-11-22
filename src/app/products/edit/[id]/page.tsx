"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Category, PickupLocation } from "@/types";

export default function EditProductPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = use(props.params);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<PickupLocation[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    categoryId: "",
    locationId: "",
    productStatus: "Available" as "Available" | "Sold",
  });

  // ดึงข้อมูลสินค้า หมวดหมู่ และจุดนัดรับจาก Supabase พร้อมตรวจสอบสิทธิ์เจ้าของประกาศ
  useEffect(() => {
    let isMounted = true;

    const fetchProductAndOptions = async () => {
      try {
        const supabase = createClient();
        const [
          {
            data: { user },
          },
          { data: product, error },
          { data: categoriesData },
          { data: locationsData },
        ] = await Promise.all([
          supabase.auth.getUser(),
          supabase
            .from("products_tb")
            .select("*")
            .eq("productId", params.id)
            .single(),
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

        if (!user) {
          router.push(`/login?redirectedFrom=/products/edit/${params.id}`);
          return;
        }

        if (error || !product) {
          setErrorMessage("ไม่พบประกาศสินค้าที่ต้องการแก้ไข");
          return;
        }

        if (product.userId !== user.id) {
          setErrorMessage("คุณไม่มีสิทธิ์แก้ไขประกาศสินค้าของผู้อื่น");
          return;
        }

        setFormData({
          title: product.productTitle,
          description: product.productDescription || "",
          price: product.price.toString(),
          categoryId: product.categoryId?.toString() || "",
          locationId: product.locationId?.toString() || "",
          productStatus:
            product.productStatus === "Sold" ? "Sold" : "Available",
        });
      } catch (error) {
        console.error("Error fetching product:", error);
        if (isMounted) setErrorMessage("ไม่สามารถดึงข้อมูลสินค้าได้");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchProductAndOptions();
    return () => {
      isMounted = false;
    };
  }, [params.id, router]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        alert("กรุณาเข้าสู่ระบบก่อนแก้ไขประกาศ");
        router.push("/login");
        return;
      }

      const { error } = await supabase
        .from("products_tb")
        .update({
          productTitle: formData.title.trim(),
          productDescription: formData.description.trim(),
          price: Number(formData.price),
          categoryId: Number(formData.categoryId),
          locationId: Number(formData.locationId),
          productStatus: formData.productStatus,
        })
        .eq("productId", params.id)
        .eq("userId", user.id);

      if (error) throw error;

      alert("อัปเดตข้อมูลสินค้าสำเร็จ!");
      router.push("/my-listings");
    } catch (error) {
      console.error("Error updating product:", error);
      alert("เกิดข้อผิดพลาดในการอัปเดตข้อมูล");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-12 text-slate-500">กำลังโหลดข้อมูล...</div>;
  }

  if (errorMessage) {
    return (
      <div className="max-w-xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center space-y-4">
        <p className="text-red-600 font-semibold">{errorMessage}</p>
        <Link
          href="/my-listings"
          className="inline-block px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-800 transition"
        >
          กลับไปหน้าประกาศของฉัน
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        แก้ไขประกาศสินค้า
      </h1>

      <form onSubmit={handleUpdate} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            ชื่อสินค้า
          </label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            รายละเอียดสินค้า
          </label>
          <textarea
            required
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            rows={5}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ราคา (บาท)
            </label>
            <input
              type="number"
              required
              min="0"
              value={formData.price}
              onChange={(e) =>
                setFormData({ ...formData, price: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              สถานะสินค้า
            </label>
            <select
              value={formData.productStatus}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  productStatus:
                    e.target.value === "Sold" ? "Sold" : "Available",
                })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 outline-none bg-white"
            >
              <option value="Available">พร้อมขาย</option>
              <option value="Sold">ขายแล้ว</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              หมวดหมู่
            </label>
            <select
              required
              value={formData.categoryId}
              onChange={(e) =>
                setFormData({ ...formData, categoryId: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 outline-none bg-white"
            >
              <option value="">-- เลือกหมวดหมู่ --</option>
              {categories.map((cat) => (
                <option key={cat.categoryId} value={String(cat.categoryId)}>
                  {cat.categoryName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              จุดนัดรับ (ภายในมหาวิทยาลัย)
            </label>
            <select
              required
              value={formData.locationId}
              onChange={(e) =>
                setFormData({ ...formData, locationId: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 outline-none bg-white"
            >
              <option value="">-- เลือกจุดนัดรับ --</option>
              {locations.map((loc) => (
                <option key={loc.locationId} value={String(loc.locationId)}>
                  {loc.locationName}
                  {loc.description ? ` — ${loc.description}` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={isUpdating}
            className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-md font-semibold hover:bg-blue-700 transition disabled:opacity-50"
          >
            {isUpdating ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
          </button>
          <Link
            href="/my-listings"
            className="flex-1 bg-gray-100 text-gray-700 text-center py-3 px-4 rounded-md font-semibold hover:bg-gray-200 transition"
          >
            ยกเลิก
          </Link>
        </div>
      </form>
    </div>
  );
}
