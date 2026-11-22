"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

interface ListingItem {
  id: string;
  title: string;
  price: number;
  status: string;
  createdAt: string;
}

export default function MyListingsPage() {
  const [listings, setListings] = useState<ListingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // ดึงรายการสินค้าของผู้ใช้งานจาก Supabase
  const fetchMyListings = async () => {
    try {
      setIsLoading(true);
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("products_tb")
        .select(
          `"productId", "productTitle", "price", "productStatus", "createdAt"`,
        )
        .eq("userId", user.id)
        .order("createdAt", { ascending: false });

      if (error) {
        console.error("Fetch listings error:", error);
        return;
      }

      if (data) {
        setListings(
          data.map((item) => ({
            id: item.productId,
            title: item.productTitle,
            price: item.price,
            status: item.productStatus,
            createdAt: item.createdAt
              ? new Date(item.createdAt).toLocaleDateString("th-TH")
              : "ไม่ระบุ",
          })),
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchMyListings();
  }, []);

  // ฟังก์ชันลบประกาศ
  const handleDelete = async (id: string) => {
    if (confirm("คุณแน่ใจหรือไม่ว่าต้องการลบประกาศนี้?")) {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from("products_tb")
        .delete()
        .eq("productId", id)
        .eq("userId", user.id);

      if (error) {
        console.error("Delete error:", error);
        alert("ไม่สามารถลบประกาศได้");
      } else {
        setListings((prev) => prev.filter((item) => item.id !== id));
      }
    }
  };

  // ฟังก์ชันเปลี่ยนสถานะเป็นขายแล้ว
  const handleMarkAsSold = async (id: string) => {
    if (
      confirm(
        "ยืนยันว่าสินค้าถูกขายแล้วใช่หรือไม่? (ประกาศจะถูกซ่อนจากหน้าหลัก)",
      )
    ) {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from("products_tb")
        .update({ productStatus: "Sold" })
        .eq("productId", id)
        .eq("userId", user.id);

      if (error) {
        console.error("Update status error:", error);
        alert("ไม่สามารถอัปเดตสถานะได้");
      } else {
        setListings((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, status: "Sold" } : item,
          ),
        );
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">ประกาศสินค้าของฉัน</h1>
        <Link
          href="/products/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition"
        >
          + ลงขายเพิ่ม
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-sm text-gray-500">
              <th className="px-6 py-4 font-medium">ชื่อสินค้า</th>
              <th className="px-6 py-4 font-medium">ราคา</th>
              <th className="px-6 py-4 font-medium">สถานะ</th>
              <th className="px-6 py-4 font-medium">วันที่ลงขาย</th>
              <th className="px-6 py-4 font-medium text-right">การจัดการ</th>
            </tr>
          </thead>
          <tbody className="text-sm text-gray-700 divide-y divide-gray-50">
            {isLoading ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-12 text-center text-gray-500"
                >
                  กำลังโหลดข้อมูลประกาศ...
                </td>
              </tr>
            ) : listings.length > 0 ? (
              listings.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {item.title}
                  </td>
                  <td className="px-6 py-4">฿{item.price.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${item.status === "Available"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-600"
                        }`}
                    >
                      {item.status === "Available" ? "พร้อมขาย" : "ขายแล้ว"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{item.createdAt}</td>
                  <td className="px-6 py-4 text-right space-x-3">
                    {/* ปุ่มจัดการ */}
                    {item.status === "Available" && (
                      <button
                        onClick={() => handleMarkAsSold(item.id)}
                        className="text-green-600 hover:underline font-medium"
                      >
                        ขายแล้ว
                      </button>
                    )}
                    <Link
                      href={`/products/edit/${item.id}`}
                      className="text-blue-600 hover:underline font-medium"
                    >
                      แก้ไข
                    </Link>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-600 hover:underline font-medium"
                    >
                      ลบ
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-12 text-center text-gray-500"
                >
                  คุณยังไม่มีประกาศสินค้า
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
