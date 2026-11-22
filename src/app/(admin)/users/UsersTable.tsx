"use client";

import { useState } from "react";
import { toggleUserBan } from "./actions";
import { User } from "@/types";

export default function UsersTable({ initialUsers }: { initialUsers: User[] }) {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleToggleBan = async (id: string, currentStatus: string) => {
    const action = currentStatus === "Active" ? "ระงับบัญชี" : "ปลดระงับบัญชี";
    if (confirm(`คุณต้องการ ${action} ผู้ใช้นี้หรือไม่?`)) {
      setIsLoading(id);
      const result = await toggleUserBan(id, currentStatus);
      
      if (result.error) {
        alert("เกิดข้อผิดพลาด: " + result.error);
      } else {
        setUsers(users.map(u => 
          u.userId === id ? { ...u, status: result.newStatus as "Active" | "Banned" } : u
        ));
      }
      setIsLoading(null);
    }
  };

  const filteredUsers = users.filter(u => 
    u.userName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.userEmail.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
        <input
          type="text"
          placeholder="ค้นหาชื่อ หรือ อีเมล..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-sm px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 outline-none"
        />
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white border-b border-gray-100 text-sm text-gray-500">
              <th className="px-6 py-3 font-medium">ชื่อแสดงผล</th>
              <th className="px-6 py-3 font-medium">อีเมล</th>
              <th className="px-6 py-3 font-medium">บทบาท</th>
              <th className="px-6 py-3 font-medium">สถานะบัญชี</th>
              <th className="px-6 py-3 font-medium text-right">การจัดการ</th>
            </tr>
          </thead>
          <tbody className="text-sm text-gray-700">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user.userId} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{user.userName}</td>
                  <td className="px-6 py-4">{user.userEmail}</td>
                  <td className="px-6 py-4">
                    <span className="capitalize">{user.role || "user"}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      user.status === "Active" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}>
                      {user.status === "Active" ? "ปกติ" : "ถูกระงับ"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {user.role !== "admin" && (
                      <button 
                        onClick={() => handleToggleBan(user.userId, user.status)}
                        disabled={isLoading === user.userId}
                        className={`text-sm font-medium hover:underline disabled:opacity-50 ${
                          user.status === "Active" ? "text-red-600" : "text-blue-600"
                        }`}
                      >
                        {isLoading === user.userId ? "กำลังประมวลผล..." : (user.status === "Active" ? "ระงับบัญชี (Ban)" : "ปลดแบน")}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  ไม่พบผู้ใช้งาน
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
