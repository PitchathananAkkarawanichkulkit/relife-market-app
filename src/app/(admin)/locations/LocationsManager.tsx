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
        <div className="glass-card-aqua p-6 rounded-4xl">
          <h2 className="text-lg font-bold text-slate-900 mb-4">เพิ่มจุดนัดรับใหม่</h2>
          <form onSubmit={handleAddLocation} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">ชื่อสถานที่</label>
              <input
                type="text"
                required
                value={newLocation.name}
                onChange={(e) => setNewLocation({ ...newLocation, name: e.target.value })}
                className="glass-input w-full px-4 py-2.5 rounded-full text-sm"
                placeholder="เช่น สนามกีฬากลาง"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">คำอธิบาย/จุดสังเกต</label>
              <textarea
                rows={3}
                value={newLocation.description}
                onChange={(e) => setNewLocation({ ...newLocation, description: e.target.value })}
                className="glass-input w-full px-4 py-3 rounded-3xl text-sm resize-none"
                placeholder="เพิ่มข้อมูลจุดสังเกตเพื่อให้หาได้ง่ายขึ้น"
              />
            </div>
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="glass-btn-primary w-full py-3 px-4 rounded-full font-semibold text-sm disabled:opacity-50"
            >
              {isSubmitting ? "กำลังเพิ่ม..." : "+ เพิ่มสถานที่"}
            </button>
          </form>
        </div>
      </div>

      {/* ส่วนตารางแสดงข้อมูล */}
      <div className="md:col-span-2">
        <div className="glass-panel rounded-4xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/60 bg-white/35">
            <h2 className="text-lg font-bold text-slate-900">รายการจุดนัดรับภายในมหาวิทยาลัย</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/25 border-b border-white/60 text-sm text-slate-600">
                  <th className="px-6 py-3.5 font-semibold">ชื่อสถานที่</th>
                  <th className="px-6 py-3.5 font-semibold">จุดสังเกต</th>
                  <th className="px-6 py-3.5 font-semibold text-right">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="text-sm text-slate-700 divide-y divide-white/50">
                {locations.length > 0 ? (
                  locations.map((loc) => (
                    <tr key={loc.locationId} className="hover:bg-white/40 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-900">{loc.locationName}</td>
                      <td className="px-6 py-4 text-slate-600">{loc.description}</td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => handleDelete(loc.locationId)}
                          className="glass-btn-soft px-3.5 py-1.5 rounded-full text-xs font-semibold text-rose-600"
                        >
                          ลบ
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-10 text-center text-slate-500">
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
