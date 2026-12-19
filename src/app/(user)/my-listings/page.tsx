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
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f172a]">
            ประกาศสินค้าของฉัน
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            จัดการรายการสินค้า อัปเดตสถานะการขาย หรือแก้ไขรายละเอียด
          </p>
        </div>

        <Link
          href="/products/create"
          className="brutal-btn brutal-btn-yellow px-5 py-2.5 rounded-full text-sm font-extrabold inline-flex items-center gap-1"
        >
          <span>+</span>
          <span>ลงขายเพิ่ม</span>
        </Link>
      </div>

      <div className="brutal-card-lg rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e2e8f0] text-xs text-[#475569]">
                <th className="px-6 py-4 font-bold">ชื่อสินค้า</th>
                <th className="px-6 py-4 font-bold">ราคา</th>
                <th className="px-6 py-4 font-bold">สถานะ</th>
                <th className="px-6 py-4 font-bold">วันที่ลงขาย</th>
                <th className="px-6 py-4 font-bold text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="text-sm text-[#0f172a] divide-y divide-[#f1f5f9]">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-[#64748b] font-medium"
                  >
                    กำลังโหลดข้อมูลประกาศ...
                  </td>
                </tr>
              ) : listings.length > 0 ? (
                listings.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#f8fafc] transition-colors"
                  >
                    <td className="px-6 py-4 font-extrabold text-[#0f172a]">
                      {item.title}
                    </td>
                    <td className="px-6 py-4 font-extrabold">
                      <span className="text-brand-gradient">
                        ฿{item.price.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 ${
                          item.status === "Available"
                            ? "status-available-pill"
                            : "bg-[#e2e8f0] text-[#475569]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            item.status === "Available"
                              ? "bg-[#0d9488]"
                              : "bg-[#64748b]"
                          }`}
                        ></span>
                        {item.status === "Available" ? "พร้อมขาย" : "ขายแล้ว"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#64748b] text-xs font-medium">
                      {item.createdAt}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2 text-xs">
                        {item.status === "Available" && (
                          <button
                            onClick={() => handleMarkAsSold(item.id)}
                            className="brutal-btn-sm brutal-btn-white px-3.5 py-1 rounded-full font-extrabold text-[#0f172a]"
                          >
                            ขายแล้ว
                          </button>
                        )}
                        <Link
                          href={`/products/edit/${item.id}`}
                          className="brutal-btn-sm brutal-btn-white inline-block px-3.5 py-1 rounded-full font-extrabold text-[#0f172a]"
                        >
                          แก้ไข
                        </Link>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="brutal-btn-sm brutal-btn-white px-3.5 py-1 rounded-full font-extrabold text-[#0f172a] hover:text-[#dc2626]"
                        >
                          ลบ
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-[#64748b] font-medium"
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
