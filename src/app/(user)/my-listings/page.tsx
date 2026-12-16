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
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            ประกาศสินค้าของฉัน
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            จัดการรายการสินค้า อัปเดตสถานะการขาย หรือแก้ไขรายละเอียด
          </p>
        </div>
        <Link
          href="/products/create"
          className="glass-btn-primary px-5 py-2.5 rounded-full text-sm font-semibold"
        >
          + ลงขายเพิ่ม
        </Link>
      </div>

      <div className="glass-panel rounded-4xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/45 border-b border-white/60 text-sm text-slate-600">
                <th className="px-6 py-4 font-semibold">ชื่อสินค้า</th>
                <th className="px-6 py-4 font-semibold">ราคา</th>
                <th className="px-6 py-4 font-semibold">สถานะ</th>
                <th className="px-6 py-4 font-semibold">วันที่ลงขาย</th>
                <th className="px-6 py-4 font-semibold text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="text-sm text-slate-700 divide-y divide-white/50">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    กำลังโหลดข้อมูลประกาศ...
                  </td>
                </tr>
              ) : listings.length > 0 ? (
                listings.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-white/45 transition-colors"
                  >
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {item.title}
                    </td>
                    <td className="px-6 py-4 font-bold text-violet-700">
                      ฿{item.price.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border border-white/70 ${
                          item.status === "Available"
                            ? "bg-teal-400/20 text-teal-800"
                            : "bg-slate-200/70 text-slate-600"
                        }`}
                      >
                        {item.status === "Available" ? "● พร้อมขาย" : "ขายแล้ว"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {item.createdAt}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                      {item.status === "Available" && (
                        <button
                          onClick={() => handleMarkAsSold(item.id)}
                          className="glass-btn-soft px-3 py-1.5 rounded-full text-xs font-semibold text-teal-700"
                        >
                          ขายแล้ว
                        </button>
                      )}
                      <Link
                        href={`/products/edit/${item.id}`}
                        className="glass-btn-soft inline-block px-3 py-1.5 rounded-full text-xs font-semibold text-violet-700"
                      >
                        แก้ไข
                      </Link>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="glass-btn-soft px-3 py-1.5 rounded-full text-xs font-semibold text-rose-600"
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
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    คุณยังไม่มีประกาศสินค้า
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
