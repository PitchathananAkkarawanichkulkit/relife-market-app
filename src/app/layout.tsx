import type { Metadata } from "next";
import { Kanit } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

const kanit = Kanit({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ReLife Market",
  description:
    "แพลตฟอร์มตลาดกลางสำหรับซื้อขายและส่งต่อสินค้ามือสองในสังคมมหาวิทยาลัย",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body
        className={`${kanit.className} liquid-canvas text-slate-900 min-h-screen flex flex-col antialiased selection:bg-violet-500 selection:text-white relative`}
      >
        {/* กลุ่มแสงสีพาสเทลพื้นหลังให้แผ่นกระจก Liquid Glass สะท้อนมิติ */}
        <div
          aria-hidden="true"
          className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
        >
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-orange-200/50 blur-3xl"></div>
          <div className="absolute top-12 right-0 w-105 h-105 rounded-full bg-cyan-200/55 blur-3xl"></div>
          <div className="absolute bottom-10 left-1/4 w-96 h-96 rounded-full bg-violet-300/45 blur-3xl"></div>
          <div className="absolute -bottom-24 right-1/6 w-96 h-96 rounded-full bg-teal-200/45 blur-3xl"></div>
        </div>

        {/* Navbar แบบ Liquid Glass ลอยตัว */}
        <Navbar />

        {/* พื้นที่แสดงผลเนื้อหาหลัก */}
        <main className="grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8">
          {children}
        </main>

        {/* Footer */}
        <Footer />
      </body>
    </html>
  );
}
