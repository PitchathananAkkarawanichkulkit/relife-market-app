"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const adminLinks = [
  { href: "/dashboard", label: "ภาพรวม & รายงาน" },
  { href: "/users", label: "จัดการผู้ใช้งาน" },
  { href: "/locations", label: "จัดการจุดนัดรับ" },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="เมนูผู้ดูแลระบบ"
      className="flex flex-wrap items-center gap-2"
    >
      {adminLinks.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`brutal-btn-sm px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold ${
              isActive
                ? "brutal-btn-yellow"
                : "brutal-btn-white text-[#0f172a]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
