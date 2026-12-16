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
    <div className="glass-panel rounded-4xl overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-white/60 flex justify-between items-center bg-white/35">
        <input
          type="text"
          placeholder="ค้นหาชื่อ หรือ อีเมล..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="glass-input w-full max-w-sm px-5 py-2.5 rounded-full text-sm"
        />
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/25 border-b border-white/60 text-sm text-slate-600">
              <th className="px-6 py-3.5 font-semibold">ชื่อแสดงผล</th>
              <th className="px-6 py-3.5 font-semibold">อีเมล</th>
              <th className="px-6 py-3.5 font-semibold">บทบาท</th>
              <th className="px-6 py-3.5 font-semibold">สถานะบัญชี</th>
              <th className="px-6 py-3.5 font-semibold text-right">การจัดการ</th>
            </tr>
          </thead>
          <tbody className="text-sm text-slate-700 divide-y divide-white/50">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user.userId} className="hover:bg-white/40 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900">{user.userName}</td>
                  <td className="px-6 py-4">{user.userEmail}</td>
                  <td className="px-6 py-4">
                    <span className="glass-pill px-3 py-1 rounded-full text-xs font-semibold capitalize text-violet-700">
                      {user.role || "user"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border border-white/70 ${
                      user.status === "Active" ? "bg-teal-400/20 text-teal-800" : "bg-rose-500/20 text-rose-700"
                    }`}>
                      {user.status === "Active" ? "ปกติ" : "ถูกระงับ"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {user.role !== "admin" && (
                      <button 
                        onClick={() => handleToggleBan(user.userId, user.status)}
                        disabled={isLoading === user.userId}
                        className={`glass-btn-soft px-3.5 py-1.5 rounded-full text-xs font-semibold disabled:opacity-50 ${
                          user.status === "Active" ? "text-rose-600" : "text-violet-700"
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
                <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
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
