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
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      
      {/* ส่วนเพิ่มจุดนัดรับใหม่ */}
      <div className="md:col-span-1">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 mb-4">เพิ่มจุดนัดรับใหม่</h2>
          <form onSubmit={handleAddLocation} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อสถานที่</label>
              <input
                type="text"
                required
                value={newLocation.name}
                onChange={(e) => setNewLocation({ ...newLocation, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 outline-none"
                placeholder="เช่น สนามกีฬากลาง"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">คำอธิบาย/จุดสังเกต</label>
              <textarea
                rows={3}
                value={newLocation.description}
                onChange={(e) => setNewLocation({ ...newLocation, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 outline-none"
                placeholder="เพิ่มข้อมูลจุดสังเกตเพื่อให้หาได้ง่ายขึ้น"
              />
            </div>
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isSubmitting ? "กำลังเพิ่ม..." : "เพิ่มสถานที่"}
            </button>
          </form>
        </div>
      </div>

      {/* ส่วนตารางแสดงข้อมูล */}
      <div className="md:col-span-2">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h2 className="text-lg font-bold text-gray-900">รายการจุดนัดรับภายในมหาวิทยาลัย</h2>
          </div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white border-b border-gray-100 text-sm text-gray-500">
                <th className="px-6 py-3 font-medium">ชื่อสถานที่</th>
                <th className="px-6 py-3 font-medium">จุดสังเกต</th>
                <th className="px-6 py-3 font-medium text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-700 divide-y divide-gray-50">
              {locations.length > 0 ? (
                locations.map((loc) => (
                  <tr key={loc.locationId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{loc.locationName}</td>
                    <td className="px-6 py-4 text-gray-500">{loc.description}</td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDelete(loc.locationId)}
                        className="text-red-600 hover:underline font-medium"
                      >
                        ลบ
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                    ยังไม่มีข้อมูลจุดนัดรับ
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
