"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const adminLinks = [
  {
    href: "/dashboard",
    label: "ภาพรวม & รายงาน",
    icon: "📊",
  },
  {
    href: "/users",
    label: "จัดการผู้ใช้งาน",
    icon: "👥",
  },
  {
    href: "/locations",
    label: "จัดการจุดนัดรับ",
    icon: "📍",
  },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="เมนูผู้ดูแลระบบ"
      className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200/80 shadow-sm"
    >
      {adminLinks.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              isActive
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
