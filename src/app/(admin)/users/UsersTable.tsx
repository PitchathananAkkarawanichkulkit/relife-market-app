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
    <div className="brutal-card-lg rounded-3xl overflow-hidden">
      <div className="p-4 sm:p-5 border-b-2 border-[#0f172a] bg-[#FFB800] flex justify-between items-center gap-3">
        <input
          type="text"
          placeholder="ค้นหาชื่อ หรือ อีเมล..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="brutal-input w-full max-w-sm px-4 py-2 rounded-full text-sm"
        />
        <span className="brutal-pill px-3.5 py-1 rounded-full text-xs font-extrabold shrink-0">
          {filteredUsers.length} คน
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#e2e8f0] text-xs text-[#475569]">
              <th className="px-5 py-3.5 font-bold">ชื่อแสดงผล</th>
              <th className="px-5 py-3.5 font-bold">อีเมล</th>
              <th className="px-5 py-3.5 font-bold">บทบาท</th>
              <th className="px-5 py-3.5 font-bold">สถานะบัญชี</th>
              <th className="px-5 py-3.5 font-bold text-right">การจัดการ</th>
            </tr>
          </thead>
          <tbody className="text-sm text-[#0f172a] divide-y divide-[#f1f5f9]">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user.userId} className="hover:bg-[#f8fafc] transition-colors">
                  <td className="px-5 py-3.5 font-extrabold text-[#0f172a]">{user.userName}</td>
                  <td className="px-5 py-3.5 text-[#475569]">{user.userEmail}</td>
                  <td className="px-5 py-3.5">
                    <span className="brutal-pill text-[#0057E7] px-3 py-0.5 rounded-full text-xs font-extrabold capitalize">
                      {user.role || "user"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`px-3 py-1 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 ${
                      user.status === "Active"
                        ? "status-available-pill"
                        : "bg-[#ffe4e6] text-[#be123c]"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        user.status === "Active" ? "bg-[#0d9488]" : "bg-[#be123c]"
                      }`}></span>
                      {user.status === "Active" ? "ปกติ" : "ถูกระงับ"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs">
                    {user.role !== "admin" && (
                      <button
                        onClick={() => handleToggleBan(user.userId, user.status)}
                        disabled={isLoading === user.userId}
                        className={`brutal-btn-sm px-3.5 py-1 rounded-full font-extrabold ${
                          user.status === "Active"
                            ? "brutal-btn-white text-[#dc2626]"
                            : "brutal-btn-yellow text-[#0f172a]"
                        }`}
                      >
                        {isLoading === user.userId
                          ? "กำลังดำเนินการ..."
                          : user.status === "Active"
                            ? "ระงับบัญชี"
                            : "ปลดระงับ"}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-[#64748b] font-medium">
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
