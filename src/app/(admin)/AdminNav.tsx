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
      className="glass-tabs flex flex-wrap items-center gap-1.5 p-1.5 rounded-full"
    >
      {adminLinks.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              isActive
                ? "glass-btn-soft text-violet-700"
                : "text-slate-600 hover:text-violet-700 hover:bg-white/45"
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
            {isActive && (
              <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-violet-500"></span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
