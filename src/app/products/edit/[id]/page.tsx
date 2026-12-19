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
    return (
      <div className="max-w-2xl mx-auto brutal-card rounded-3xl text-center py-12 text-sm font-semibold text-[#475569]">
        กำลังโหลดข้อมูล...
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="max-w-xl mx-auto brutal-card-danger p-8 rounded-3xl text-center space-y-4">
        <p className="text-sm font-extrabold">{errorMessage}</p>
        <Link
          href="/my-listings"
          className="brutal-btn brutal-btn-yellow inline-block px-6 py-2.5 rounded-full text-sm font-extrabold"
        >
          กลับไปหน้าประกาศของฉัน
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a]">
          แก้ไขประกาศสินค้า
        </h1>
        <p className="text-xs sm:text-sm text-[#475569] mt-1">
          ปรับปรุงรายละเอียด ราคา หรือสถานะการขายสินค้าของคุณ
        </p>
      </div>

      <div className="brutal-panel p-6 sm:p-8 rounded-3xl">
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
              ชื่อสินค้า
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
              รายละเอียดสินค้า
            </label>
            <textarea
              required
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={5}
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
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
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
                className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
              >
                <option value="Available">พร้อมขาย</option>
                <option value="Sold">ขายแล้ว</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
                หมวดหมู่
              </label>
              <select
                required
                value={formData.categoryId}
                onChange={(e) =>
                  setFormData({ ...formData, categoryId: e.target.value })
                }
                className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
              >
                <option value="">เลือกหมวดหมู่</option>
                {categories.map((cat) => (
                  <option key={cat.categoryId} value={String(cat.categoryId)}>
                    {cat.categoryName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
                จุดนัดรับภายในมหาวิทยาลัย
              </label>
              <select
                required
                value={formData.locationId}
                onChange={(e) =>
                  setFormData({ ...formData, locationId: e.target.value })
                }
                className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
              >
                <option value="">เลือกจุดนัดรับ</option>
                {locations.map((loc) => (
                  <option key={loc.locationId} value={String(loc.locationId)}>
                    {loc.locationName}
                    {loc.description ? ` — ${loc.description}` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="submit"
              disabled={isUpdating}
              className="brutal-btn brutal-btn-blue flex-1 py-3 px-4 rounded-full text-sm font-extrabold"
            >
              {isUpdating ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
            </button>
            <Link
              href="/my-listings"
              className="brutal-btn brutal-btn-white flex-1 text-center py-3 px-4 rounded-full text-sm font-extrabold"
            >
              ยกเลิก
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
