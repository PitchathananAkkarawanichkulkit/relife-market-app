"use client";

import { useState } from "react";
import { addLocation, deleteLocation } from "./actions";
import { PickupLocation } from "@/types";

export default function LocationsManager({ initialLocations }: { initialLocations: PickupLocation[] }) {
  const [locations, setLocations] = useState<PickupLocation[]>(initialLocations);
  const [newLocation, setNewLocation] = useState({ name: "", description: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocation.name.trim()) return;
    
    setIsSubmitting(true);
    const result = await addLocation(newLocation.name, newLocation.description);
    
    if (result.error) {
      alert("เกิดข้อผิดพลาดในการเพิ่มสถานที่: " + result.error);
    } else {
      setNewLocation({ name: "", description: "" });
      if (result.location) {
        setLocations((prev) => [...prev, result.location]);
      }
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id: number) => {
    if (confirm("ลบจุดนัดรับนี้หรือไม่? (หากมีสินค้าที่ผูกกับจุดรับนี้อยู่อาจไม่สามารถลบได้)")) {
      const result = await deleteLocation(id);
      
      if (result.error) {
        alert("ลบไม่สำเร็จ: " + result.error);
      } else {
        setLocations(locations.filter(loc => loc.locationId !== id));
      }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* ส่วนเพิ่มจุดนัดรับใหม่ */}
      <div className="md:col-span-1">
        <div className="brutal-card-yellow p-6 rounded-3xl">
          <h2 className="text-base font-extrabold text-[#0f172a] mb-4">
            เพิ่มจุดนัดรับใหม่
          </h2>
          <form onSubmit={handleAddLocation} className="space-y-3.5">
            <div>
              <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
                ชื่อสถานที่
              </label>
              <input
                type="text"
                required
                value={newLocation.name}
                onChange={(e) => setNewLocation({ ...newLocation, name: e.target.value })}
                className="brutal-input w-full px-4 py-2.5 rounded-full text-sm"
                placeholder="เช่น สนามกีฬากลาง"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-[#0f172a] mb-1.5">
                คำอธิบาย / จุดสังเกต
              </label>
              <textarea
                rows={3}
                value={newLocation.description}
                onChange={(e) => setNewLocation({ ...newLocation, description: e.target.value })}
                className="brutal-input w-full px-4 py-2.5 rounded-2xl text-sm resize-none"
                placeholder="เพิ่มข้อมูลจุดสังเกตเพื่อให้หาได้ง่ายขึ้น"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="brutal-btn brutal-btn-blue w-full py-3 px-4 rounded-full font-extrabold text-sm"
            >
              {isSubmitting ? "กำลังเพิ่ม..." : "+ เพิ่มสถานที่"}
            </button>
          </form>
        </div>
      </div>

      {/* ส่วนตารางแสดงข้อมูล */}
      <div className="md:col-span-2">
        <div className="brutal-card-lg rounded-3xl overflow-hidden">
          <div className="px-6 py-4 border-b-2 border-[#0f172a] bg-[#f8fafc] flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#0f172a]">
              รายการจุดนัดรับภายในมหาวิทยาลัย
            </h2>
            <span className="brutal-pill text-[#0057E7] text-xs font-extrabold px-3 py-0.5 rounded-full">
              {locations.length} แห่ง
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e2e8f0] text-xs text-[#475569]">
                  <th className="px-6 py-3.5 font-bold">ชื่อสถานที่</th>
                  <th className="px-6 py-3.5 font-bold">จุดสังเกต</th>
                  <th className="px-6 py-3.5 font-bold text-right">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="text-sm text-[#0f172a] divide-y divide-[#f1f5f9]">
                {locations.length > 0 ? (
                  locations.map((loc) => (
                    <tr key={loc.locationId} className="hover:bg-[#f8fafc] transition-colors">
                      <td className="px-6 py-4 font-extrabold text-[#0f172a]">{loc.locationName}</td>
                      <td className="px-6 py-4 text-[#475569]">{loc.description}</td>
                      <td className="px-6 py-4 text-right text-xs">
                        <button
                          onClick={() => handleDelete(loc.locationId)}
                          className="brutal-btn-sm brutal-btn-white px-3.5 py-1 rounded-full text-[#dc2626] font-extrabold"
                        >
                          ลบ
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-10 text-center text-[#64748b] font-medium">
                      ยังไม่มีข้อมูลจุดนัดรับ
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
